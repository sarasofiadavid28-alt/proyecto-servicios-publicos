-- Esquema del microservicio de gestión de servicios públicos
create schema if not exists servicios_publicos;

-- DECISIÓN DOCUMENTADA: una cuenta (Google) puede gestionar VARIOS clientes (1:N).
-- cuenta_id guarda el id de la cuenta como dato simple; NO hay FK entre esquemas
-- porque ningún microservicio consulta las tablas del otro.
create table if not exists servicios_publicos.cliente (
  id         serial primary key,
  cuenta_id  int not null,
  nombre     varchar(150) not null,
  documento  varchar(20)  not null unique,
  direccion  varchar(200) not null,
  ciudad     varchar(100) not null,
  latitud    numeric(9,6),   -- necesarias para consultar el clima (Open-Meteo)
  longitud   numeric(9,6),
  estado     smallint not null default 1 check (estado in (0,1)),  -- 0 = borrado lógico
  creado_en  timestamptz not null default now()
);

create table if not exists servicios_publicos.servicio_contratado (
  id             serial primary key,
  cliente_id     int not null references servicios_publicos.cliente(id),
  tipo           varchar(20) not null check (tipo in ('Acueducto','Energía','Gas')),
  estado         smallint not null default 1 check (estado in (0,1)),
  fecha_contrato date not null default current_date
);
-- Un cliente no puede tener dos servicios ACTIVOS del mismo tipo (el servicio responde 409)
create unique index if not exists uq_servicio_activo_por_tipo
  on servicios_publicos.servicio_contratado (cliente_id, tipo) where estado = 1;

create table if not exists servicios_publicos.consumo (
  id                   serial primary key,
  servicio_id          int not null references servicios_publicos.servicio_contratado(id),
  periodo              char(7) not null check (periodo ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  fecha_lectura        date not null,
  cantidad             numeric(12,2) not null check (cantidad > 0),
  temperatura_promedio numeric(5,2),   -- dato externo (nullable si la API falla)
  precipitacion_mm     numeric(7,2),
  creado_en            timestamptz not null default now(),
  unique (servicio_id, periodo)
);

create table if not exists servicios_publicos.factura (
  id            serial primary key,
  cliente_id    int not null references servicios_publicos.cliente(id),
  servicio_id   int not null references servicios_publicos.servicio_contratado(id),
  consumo_id    int not null unique references servicios_publicos.consumo(id),
  tarifa        numeric(12,4) not null,
  valor_total   numeric(14,2) not null,
  estado        varchar(10) not null default 'pendiente' check (estado in ('pendiente','pagada')),
  fecha_emision date not null default current_date,
  fecha_pago    timestamptz
);

create table if not exists servicios_publicos.pqrs (
  id              serial primary key,
  cliente_id      int not null references servicios_publicos.cliente(id),
  tipo            varchar(15) not null check (tipo in ('Petición','Queja','Reclamo','Sugerencia')),
  descripcion     varchar(1000) not null,
  estado          varchar(12) not null default 'abierta' check (estado in ('abierta','respondida')),
  respuesta       varchar(2000),
  fecha           timestamptz not null default now(),
  fecha_respuesta timestamptz
);

alter table servicios_publicos.cliente             enable row level security;
alter table servicios_publicos.servicio_contratado enable row level security;
alter table servicios_publicos.consumo             enable row level security;
alter table servicios_publicos.factura             enable row level security;
alter table servicios_publicos.pqrs                enable row level security;
revoke all on schema servicios_publicos from anon, authenticated;

-- ===== Datos de ejemplo (ficticios). cuenta_id = 1 (primera cuenta que inicie sesión) =====
insert into servicios_publicos.cliente (cuenta_id,nombre,documento,direccion,ciudad,latitud,longitud) values
 (1,'María Fernanda Ospina','1001234501','Calle 50 # 45-10','Medellín',6.2442,-75.5812),
 (1,'Carlos Andrés Rojas','1001234502','Carrera 7 # 72-30','Bogotá',4.7110,-74.0721),
 (1,'Luz Marina Cárdenas','1001234503','Avenida 6N # 25-15','Cali',3.4516,-76.5320),
 (1,'Jhon Alexander Pérez','1001234504','Calle 84 # 51-20','Barranquilla',10.9685,-74.7813);

insert into servicios_publicos.servicio_contratado (cliente_id,tipo) values
 (1,'Acueducto'),(1,'Energía'),(2,'Energía'),(2,'Gas'),(3,'Acueducto'),(4,'Energía');

insert into servicios_publicos.consumo (servicio_id,periodo,fecha_lectura,cantidad,temperatura_promedio,precipitacion_mm) values
 (1,'2026-08','2026-08-30',18.50,22.1,120.5),
 (1,'2026-09','2026-09-29',20.00,22.8,95.0),
 (1,'2026-10','2026-10-30',24.30,23.5,60.2),
 (2,'2026-08','2026-08-30',210,22.1,120.5),
 (2,'2026-09','2026-09-29',225,22.8,95.0),
 (2,'2026-10','2026-10-30',260,23.5,60.2),
 (3,'2026-10','2026-10-30',180,14.2,85.0),
 (4,'2026-10','2026-10-30',12.50,14.2,85.0),
 (5,'2026-10','2026-10-30',15.00,25.6,40.1),
 (6,'2026-10','2026-10-30',340,29.8,10.4);

insert into servicios_publicos.factura (cliente_id,servicio_id,consumo_id,tarifa,valor_total,estado,fecha_pago) values
 (1,1,1,3200,59200,'pagada',now()),
 (1,1,2,3200,64000,'pagada',now()),
 (1,1,3,3200,77760,'pendiente',null),
 (1,2,6,850,221000,'pendiente',null),
 (2,3,7,850,153000,'pendiente',null),
 (4,6,10,850,289000,'pagada',now());

insert into servicios_publicos.pqrs (cliente_id,tipo,descripcion,estado,respuesta,fecha_respuesta) values
 (1,'Reclamo','El valor de la factura de octubre de energía es mucho más alto que el de los meses anteriores.','abierta',null,null),
 (2,'Queja','Llevamos tres días con baja presión de agua en el barrio y nadie nos ha informado el motivo.','abierta',null,null),
 (3,'Petición','Solicito la revisión del medidor de acueducto, creo que marca de más.','abierta',null,null),
 (4,'Sugerencia','Sería útil poder recibir la factura por correo electrónico.','respondida','Gracias por su sugerencia, la hemos remitido al área de facturación.',now()),
 (1,'Petición','Solicito copia de la factura de agosto.','respondida','Enviamos la copia solicitada a su correo registrado.',now());
