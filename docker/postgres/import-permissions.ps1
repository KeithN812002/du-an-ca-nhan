# Nạp file permission JSON (định dạng export/import của màn Quản lý quyền) thẳng vào sa_permission.
# Dùng khi DB còn trống quyền nên chưa vào được màn Import. Chỉ THÊM code chưa có (không sửa/xoá).
# Sau đó chạy seed-admin.sql để gán quyền mới cho role ADMIN.
#
#   .\docker\postgres\import-permissions.ps1                       # SA + SHOP (mặc định)
#   .\docker\postgres\import-permissions.ps1 -Files docs\specs\x.json -Container core-postgres
param(
    [string[]]$Files = @('docs\specs\core-sa-permissions.json', 'docs\specs\FS-001-shop-permissions.json'),
    [string]$Container = 'core-postgres',
    [string]$DbUser = 'core',
    [string]$DbName = 'core'
)
$ErrorActionPreference = 'Stop'

# Literal SQL: NULL khi rỗng, escape nháy đơn
function Sql([object]$v) {
    if ($null -eq $v -or "$v" -eq '') { return 'NULL' }
    if ($v -is [int] -or $v -is [long]) { return "$v" }
    return "'" + ("$v" -replace "'", "''") + "'"
}

$columns = 'id, code, name, foreign_name, parent_code, app_code, module_code, type, url, url_segment, path_folder, uri, method, button_action, icon, sort_order, description, status, created_date, created_by, updated_date, updated_by'
$sb = New-Object Text.StringBuilder
[void]$sb.AppendLine('BEGIN;')
foreach ($file in $Files) {
    $json = [IO.File]::ReadAllText((Resolve-Path $file), [Text.Encoding]::UTF8) | ConvertFrom-Json
    [void]$sb.AppendLine("-- $file ($($json.permissions.Count))")
    foreach ($p in $json.permissions) {
        $values = @($p.id, $p.code, $p.name, $p.foreignName, $p.parentCode, $p.appCode, $p.moduleCode, $p.type, $p.url,
            $p.urlSegment, $p.pathFolder, $p.uri, $p.method, $p.buttonAction, $p.icon, $p.sortOrder, $p.description, $p.status) |
            ForEach-Object { Sql $_ }
        # VALUES -> literal được ép theo kiểu cột (enum PermissionEnum/MethodEnum/StatusBasic)
        [void]$sb.AppendLine("INSERT INTO sa_permission ($columns) VALUES ($($values -join ', '), now(), 'system', now(), 'system') ON CONFLICT (code) DO NOTHING;")
    }
}
[void]$sb.AppendLine('COMMIT;')
[void]$sb.AppendLine('SELECT module_code, type, count(*) FROM sa_permission GROUP BY 1, 2 ORDER BY 1, 2;')

# Không pipe chuỗi sang podman: PowerShell 5.1 làm hỏng UTF-8 (tiếng Việt). Ghi file rồi psql -f.
$tmp = Join-Path $env:TEMP 'import-permissions.sql'
[IO.File]::WriteAllText($tmp, $sb.ToString(), (New-Object Text.UTF8Encoding $false))
podman cp $tmp "${Container}:/tmp/import-permissions.sql"
podman exec $Container psql -U $DbUser -d $DbName -v ON_ERROR_STOP=1 -q -f /tmp/import-permissions.sql
$code = $LASTEXITCODE
Remove-Item $tmp
if ($code -ne 0) { throw "psql exit $code" }
