# Deploy production (VPS + GitHub Actions)

Toàn bộ hệ thống (FE, BE, PostgreSQL, Redis, Keycloak, MinIO) chạy trên một VPS bằng Docker Compose. Mỗi lần push lên nhánh `main`/`master`, GitHub Actions SSH vào VPS, kéo code mới và build lại.

```text
Internet ──443──> Caddy (HTTPS tự động)
                   ├── /be/*   -> backend:8200   (Spring Boot, cấu hình từ .env + application.yml)
                   ├── /auth/* -> keycloak:8080
                   └── /*      -> web:80         (nginx phục vụ SPA)
postgres, redis, minio: chỉ trong mạng nội bộ compose, không mở cổng ra ngoài.
```

| File | Vai trò |
| ---- | ------- |
| [`docker-compose.yml`](../docker-compose.yml) | Hạ tầng (dùng chung với local) |
| [`docker-compose.prod.yml`](../docker-compose.prod.yml) | Thêm backend, web, Caddy; đóng cổng hạ tầng; cấu hình Keycloak sau proxy |
| [`deploy/Caddyfile`](../deploy/Caddyfile) | Định tuyến và HTTPS |
| [`be/Dockerfile`](../be/Dockerfile), [`fe/apps/web/Dockerfile`](../fe/apps/web/Dockerfile) | Image BE, FE |
| [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) | Tự deploy khi push `main` |

## 1. Chuẩn bị VPS (một lần)

- Ubuntu 22.04/24.04, tối thiểu **2 vCPU, 4 GB RAM** (build Maven + pnpm và chạy Keycloak, Postgres trên cùng máy). Mở cổng 22, 80, 443.
- Domain trỏ bản ghi A về IP VPS. Chưa có domain thì dùng `<IP>.sslip.io` (vd `203.0.113.10.sslip.io`), Let's Encrypt vẫn cấp HTTPS được.
- Cài Docker Engine + Compose plugin (>= 2.24.4):

  ```bash
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker $USER   # đăng xuất/đăng nhập lại
  ```

- Clone repo:

  ```bash
  sudo mkdir -p /opt/pokeacademy && sudo chown $USER /opt/pokeacademy
  git clone https://github.com/<owner>/<repo>.git /opt/pokeacademy
  ```

## 2. Tạo file bí mật trên VPS (một lần, không commit)

Trong `/opt/pokeacademy`, chỉ cần tạo duy nhất file `.env`:

```bash
cp .env.example .env
```

Điền mọi giá trị trong `.env`. Riêng production cần lưu ý:
- `APP_DOMAIN=<domain>`
- `FE_URL=https://<domain>` (Keycloak dùng làm redirect URI của client, BE dùng làm `app.login-url`)
- Mật khẩu mạnh, ngẫu nhiên cho Postgres, Keycloak admin, MinIO, `KC_CLIENT_SECRET`, khóa AES `APP_EMAIL_CRYPTO_KEY` (16, 24 hoặc 32 ký tự ASCII), thông tin ngân hàng `SHOP_PAYMENT_*`, và `ANTHROPIC_API_KEY` (nếu bật chatbot).

Không cần tự đổi host nội bộ: `docker-compose.prod.yml` tự nạp `.env` cho `backend` và ghi đè sẵn các biến mạng nội bộ Docker (`POSTGRES_HOST=postgres`, `POSTGRES_PORT=5432`, `REDIS_HOST=redis`, `REDIS_PORT=6379`, `KEYCLOAK_AUTH_SERVER_URL=http://keycloak:8080/auth`, `MINIO_HOST_URL=http://minio:9000`) cùng `JWT_ISSUER_URI=https://${APP_DOMAIN}/auth/realms/${KC_REALM}` (URL công khai khớp với `iss` trong token do Keycloak phát hành).

## 3. Chạy lần đầu

```bash
cd /opt/pokeacademy
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f backend
```

Lần đầu Postgres tự chạy DDL và dữ liệu mẫu, Keycloak import realm. Sau đó nạp quyền và seed admin theo bước 4–5 trong [README](../README.md); các lệnh `psql` chạy qua `docker exec -i core-postgres psql -U <user> -d core < file.sql`.

Kiểm tra: `https://<domain>` (FE), `https://<domain>/store` (storefront), `https://<domain>/be/actuator/health` (BE).

## 4. Bật tự deploy từ GitHub

1. Trên máy cá nhân tạo khoá riêng cho deploy: `ssh-keygen -t ed25519 -f deploy_key -N ""`. Thêm `deploy_key.pub` vào `~/.ssh/authorized_keys` của user deploy trên VPS.
2. GitHub repo → Settings → Secrets and variables → Actions → New repository secret:

   | Secret | Giá trị |
   | ------ | ------- |
   | `VPS_HOST` | IP hoặc domain VPS |
   | `VPS_USER` | user SSH (thuộc nhóm `docker`) |
   | `VPS_SSH_KEY` | nội dung file `deploy_key` (private) |
   | `VPS_APP_DIR` | `/opt/pokeacademy` |

3. Push lên `main` hoặc `master` (hoặc tab Actions → Deploy → Run workflow). Workflow chạy `git reset --hard origin/<nhánh>` rồi `up -d --build`; file `.env` không bị đụng vì nằm trong `.gitignore`.

## Lưu ý

- Keycloak đang chạy `start-dev` (H2 trong volume `keycloak-data`), đủ cho dự án cá nhân; production nghiêm túc nên chuyển sang `start` với Postgres.
- Sao lưu định kỳ volume `postgres-data`, `minio-data`, `keycloak-data`.
- Đổi cấu hình BE: sửa `.env` trên VPS rồi chạy `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --force-recreate backend` (tạo lại container `core-backend` để nạp biến môi trường mới).
