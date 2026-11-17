-- Schema core (bảng sa_*): enum, bảng System Administration + email outbox/template, khoá ngoại.
-- Sinh từ entity JPA bằng Hibernate schema-generation (scripts.action=create), không sửa tay cấu trúc.
-- Postgres container tự chạy file này lần đầu (volume rỗng), trước 90-shop.sql.
-- Cập nhật khi entity bom-sa / core-email thay đổi: xem docs/specs/core-schema-generation.md.


    create type StatusBasic as enum ('ACTIVE','INACTIVE');

    create cast (varchar as StatusBasic) with inout as implicit;

    create cast (StatusBasic as varchar) with inout as implicit;

    create type MethodEnum as enum ('DELETE','GET','PATCH','POST','PUT');

    create cast (varchar as MethodEnum) with inout as implicit;

    create cast (MethodEnum as varchar) with inout as implicit;

    create type PermissionEnum as enum ('API','FUNCTION','GROUP','MENU','PAGE','ROOT');

    create cast (varchar as PermissionEnum) with inout as implicit;

    create cast (PermissionEnum as varchar) with inout as implicit;

    create type StatusEmailOutbox as enum ('CANCELLED','FAIL','NEW','PENDING','PROCESSING','SUCCESS');

    create cast (varchar as StatusEmailOutbox) with inout as implicit;

    create cast (StatusEmailOutbox as varchar) with inout as implicit;

    create table sa_department (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        ext_id uuid not null unique,
        id uuid not null,
        unit_id uuid,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        name varchar(200) not null,
        description varchar(500),
        status StatusBasic not null,
        primary key (id)
    );

    create table sa_email_outbox (
        retry_count integer not null,
        created_date timestamp(6) not null,
        sent_at timestamp(6),
        updated_date timestamp(6) not null,
        id uuid not null,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        event_type varchar(100) not null,
        error_message varchar(500),
        subject varchar(500),
        body text,
        receiver text not null,
        variables text,
        status StatusEmailOutbox not null,
        primary key (id)
    );

    create table sa_email_template (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        id uuid not null,
        created_by varchar(50) not null,
        module varchar(50) not null,
        updated_by varchar(50) not null,
        event_type varchar(100) not null unique,
        subject_template varchar(500) not null,
        body_template text,
        status StatusBasic not null,
        variables text[],
        primary key (id)
    );

    create table sa_email_template_variable (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        id uuid not null,
        code varchar(50) not null unique,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        label varchar(200) not null,
        primary key (id)
    );

    create table sa_gender (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        ext_id uuid not null unique,
        id uuid not null,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        name varchar(200) not null,
        status StatusBasic not null,
        primary key (id)
    );

    create table sa_permission (
        sort_order integer,
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        id uuid not null,
        app_code varchar(20) not null,
        code varchar(20) not null unique,
        module_code varchar(20) not null,
        button_action varchar(50),
        created_by varchar(50) not null,
        parent_code varchar(50),
        updated_by varchar(50) not null,
        icon varchar(100),
        foreign_name varchar(200),
        name varchar(200) not null,
        url_segment varchar(200),
        description varchar(500),
        path_folder varchar(500),
        uri varchar(500),
        url varchar(500),
        method MethodEnum,
        status StatusBasic not null,
        type PermissionEnum not null,
        primary key (id)
    );

    create table sa_position (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        ext_id uuid not null unique,
        id uuid not null,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        name varchar(200) not null,
        description varchar(500),
        status StatusBasic not null,
        primary key (id)
    );

    create table sa_role (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        id uuid not null,
        app_code varchar(20) not null,
        code varchar(20) not null unique,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        name varchar(200) not null unique,
        status StatusBasic not null,
        primary key (id)
    );

    create table sa_role_permission (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        id uuid not null,
        permission_id uuid not null,
        role_id uuid not null,
        app_code varchar(20) not null,
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        status StatusBasic not null,
        primary key (id),
        constraint uk_sa_role_permission_role_perm unique (role_id, permission_id)
    );

    create table sa_unit (
        created_date timestamp(6) not null,
        updated_date timestamp(6) not null,
        ext_id uuid not null unique,
        id uuid not null,
        code varchar(50),
        created_by varchar(50) not null,
        updated_by varchar(50) not null,
        name varchar(200) not null,
        description varchar(500),
        status StatusBasic not null,
        primary key (id)
    );

    create table sa_user (
        is_deleted boolean not null default false,
        is_internal boolean not null,
        created_date timestamp(6) not null,
        deleted_date timestamp(6),
        updated_date timestamp(6) not null,
        department_id uuid,
        ext_id uuid,
        gender_id uuid,
        id uuid not null,
        position_id uuid,
        unit_id uuid,
        app_code varchar(20) not null,
        created_by varchar(50) not null,
        deleted_by varchar(50),
        external_unit_code varchar(50),
        updated_by varchar(50) not null,
        user_name varchar(50) not null unique,
        email varchar(100),
        personal_name varchar(200) not null,
        roles text[],
        status StatusBasic not null,
        primary key (id)
    );

    alter table if exists sa_role_permission 
       add constraint FKduav43areivdlxhb55wahvx4s 
       foreign key (permission_id) 
       references sa_permission;

    alter table if exists sa_role_permission 
       add constraint FK9qw1o74yovclwtjs5xeh4gd1k 
       foreign key (role_id) 
       references sa_role;
