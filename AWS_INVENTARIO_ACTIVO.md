# Inventario Activo de Recursos AWS — EcoRAEE Cloud

- **Cuenta AWS:** `760073506690`
- **Región auditada:** `us-east-1` (N. Virginia)
- **Fecha de auditoría:** `2026-12-15` (19:56 UTC-5)
- **VPC principal:** `vpc-0d24162b20e2bc4f1` (VPC predeterminada)

---

## Semáforo de Estado General

| Estado | Categoría | Recursos actuales | Impacto en costo |
|---|---|---|---|
| 🟢 **Encendido / Activo ahora** | Cómputo y Base de Datos | 3 servicios ECS Fargate (`1/1` cada uno) + 1 instancia RDS `ecoraee-db` (`available`) + 4 IPs públicas IPv4 activas (3 tareas ECS + 1 RDS) | **Genera costo por hora** mientras permanezcan encendidos |
| 🟡 **Pausado / En reposo** | Cómputo legado y Backups | 1 instancia EC2 detenida (`i-046b3a58848297fe3` / `ecoraee-backend`) con volumen EBS de `8 GB gp3` + 10 snapshots automáticos de RDS | Sin costo de cómputo por hora; costo mínimo de almacenamiento EBS (`8 GB`) |
| 🔵 **Configuración / Almacenamiento pasivo** | S3, ECR, IAM, SSM, CloudWatch, VPC | 2 buckets S3, 3 repositorios ECR, 6 Security Groups, 4 grupos / 4 usuarios / 3 roles IAM, 1 parámetro SSM `SecureString`, 3 Log Groups y 1 alarma CloudWatch | Costo nulo o mínimo por uso (sin NAT Gateways ni Load Balancers activos) |

---

## 1. Cómputo y Bases de Datos

### 1.1 Amazon ECS Fargate (`ecoraee-cluster`) 🟢

| Servicio | Estado | `desiredCount` | `runningCount` | Task Definition | Task ID activa | ENI | IP pública actual | URL del servicio |
|---|---|---|---|---|---|---|---|---|
| `ms-dispositivos-svc` | `ACTIVE` | `1` | `1` | `ms-dispositivos:1` | `064a2290a1b44b179e1bb6842798dabf` | `eni-0cb3dcb318ea8aafe` | `3.80.95.155` | http://3.80.95.155:8000 |
| `ms-trazabilidad-svc` | `ACTIVE` | `1` | `1` | `ms-trazabilidad:1` | `b1b50f4cc46041f8910e8ff0e66c7bdf` | `eni-0a5d251d8114ee537` | `32.202.238.190` | http://32.202.238.190:8001 |
| `ms-evidencias-svc` | `ACTIVE` | `1` | `1` | `ms-evidencias:1` | `e04b7e27e8c3415c8be9746750138a20` | `eni-0baa3bf6129f0c7be` | `98.94.80.72` | http://98.94.80.72:8002 |

> **Nota:** Cada tarea corre en Fargate (`256 CPU` / `512 MB RAM`) con IP pública dinámica. Al escalar a `0` se detiene el cobro por hora.

### 1.2 Amazon RDS 🟢

| Instancia | Motor / Versión | Clase | Estado | Almacenamiento | Multi-AZ | Acceso público | Endpoint | Security Group |
|---|---|---|---|---|---|---|---|---|
| `ecoraee-db` | `sqlserver-ex` (`15.00.4500.2.v1`) | `db.t3.micro` | `available` | `20 GB` (`gp3`) | No | Sí (`18.211.210.63`) | `ecoraee-db.cs5k2m2smnwy.us-east-1.rds.amazonaws.com:1433` | `sg-0ade3c7d9ac02e3d9` |

#### Snapshots de RDS (`ecoraee-db`) 🟡
Se registran **10 snapshots automáticos** en estado `available` (`20 GB` asignados, sin snapshots manuales adicionales):
- `rds:ecoraee-db-2026-12-02-09-01` hasta `rds:ecoraee-db-2026-12-09-09-01` (8 diarios)
- `rds:ecoraee-db-2026-12-13-18-38`
- `rds:ecoraee-db-2026-12-16-00-37`

### 1.3 Amazon EC2 y Revisión de Costos Ocultos 🟡

| Recurso | Identificador | Detalle / Estado | Observación de costo |
|---|---|---|---|
| **Instancia EC2** | `i-046b3a58848297fe3` (`ecoraee-backend`) | `t2.micro` — estado `stopped` (sin IP pública) | Sin costo de cómputo por hora |
| **Volúmenes EBS** | `vol-0e3ff9b0e7a4695a0` | `8 GB gp3` — estado `in-use` (adjunto a `i-046b3a58848297fe3`) | **0 volúmenes huérfanos**; este volumen sigue generando almacenamiento mínimo (~$0.64/mes) mientras exista la EC2 detenida |
| **Elastic IPs** | `eipalloc-0d665a5f2d1488a26` (`18.211.210.63`) | Asociada a `eni-0c08e2663bfd3e35f` (`ServiceManaged: rds`) | **0 Elastic IPs huérfanas**; pertenece a la instancia RDS pública `ecoraee-db` |
| **NAT Gateways** | Ninguno (`0`) | — | Sin costos ocultos de NAT |
| **Load Balancers (ALB/NLB)** | Ninguno (`0`) | — | Sin costos ocultos de balanceadores |

---

## 2. Almacenamiento, Contenedores y Red 🔵

### 2.1 Amazon S3

| Bucket | Fecha de creación | Hosting Web Estático | Regla de Ciclo de Vida | Uso principal |
|---|---|---|---|---|
| `ecoraee-frontend-emilio-2026` | `2026-11-23` | **Habilitado** (`index.html` / `index.html`) — http://ecoraee-frontend-emilio-2026.s3-website-us-east-1.amazonaws.com | No configurada | Frontend React + Vite de EcoRAEE |
| `ecoraee-evidencias-emilio-2026` | `2026-11-23` | No | **Activa:** `EcoRAEE-Evidencias-Lifecycle` (`Enabled` -> `STANDARD_IA` a los `30` días, `GLACIER_IR` a los `90` días) | Evidencias fotográficas/documentales de `ms-evidencias` |

### 2.2 Amazon ECR

| Repositorio | URI | Mutabilidad de tags | Imágenes etiquetadas | Total de objetos (incl. sin tag) | Último push |
|---|---|---|---|---|---|
| `ms-dispositivos` | `760073506690.dkr.ecr.us-east-1.amazonaws.com/ms-dispositivos` | `IMMUTABLE_WITH_EXCLUSION` | `latest` (~75.2 MB), `v1.0.0` (~75.2 MB) | 9 (2 con tag, 7 sin tag/índices) | `2026-12-13` |
| `ms-trazabilidad` | `760073506690.dkr.ecr.us-east-1.amazonaws.com/ms-trazabilidad` | `IMMUTABLE_WITH_EXCLUSION` | `latest` (~75.2 MB), `v1.0.0` (~75.2 MB) | 9 (2 con tag, 7 sin tag/índices) | `2026-12-13` |
| `ms-evidencias` | `760073506690.dkr.ecr.us-east-1.amazonaws.com/ms-evidencias` | `IMMUTABLE` | `latest` (~93.4 MB), `v1.0.0` (~93.4 MB) | 6 (2 con tag, 4 sin tag/índices) | `2026-12-13` |

### 2.3 VPC y Security Groups (`vpc-0d24162b20e2bc4f1`)

#### Security Groups de EcoRAEE
| Group ID | Nombre | Descripción | Reglas de entrada (Inbound) |
|---|---|---|---|
| `sg-0cc83c053e205d207` | `ecoraee-ecs-sg` | Microservicios EcoRAEE Cloud en ECS Fargate | `TCP 8000-8002` desde `0.0.0.0/0` |
| `sg-0ade3c7d9ac02e3d9` | `ecoraee-rds` | Base de datos RDS `ecoraee-db` | `TCP 1433` desde `sg-0cc83c053e205d207` (`ecoraee-ecs-sg`), `sg-0807159d43753f3f0` (`ecoraee-ec2-sg`) y `157.100.191.162/32` |
| `sg-0807159d43753f3f0` | `ecoraee-ec2-sg` | Instancia EC2 legada `ecoraee-backend` | `TCP 8000` desde `0.0.0.0/0`, `TCP 22` desde `0.0.0.0/0` |

#### Otros Security Groups presentes en la cuenta
| Group ID | Nombre | Reglas de entrada (Inbound) |
|---|---|---|
| `sg-0f8e4cd79e927d2a3` | `default` | Todo tráfico interno (`sg-0f8e4cd79e927d2a3`), `TCP 8000-8003` (`0.0.0.0/0`), `TCP 2049` (`0.0.0.0/0`) |
| `sg-0797631204535839c` | `launch-wizard` | `TCP 8000` (`0.0.0.0/0`), `TCP 22` (`0.0.0.0/0`) |
| `sg-00f1972857fcc942f` | `SGPuntoExtra2026` | `TCP 80` (`0.0.0.0/0`) |

---

## 3. Seguridad y Monitorización 🔵

### 3.1 IAM (Grupos, Usuarios, Roles y Políticas Administradas por el Cliente)

| Tipo | Nombre | ARN / Detalle | Estado / Uso |
|---|---|---|---|
| **Grupo** | `EcoRAEE-Admins` | `arn:aws:iam::760073506690:group/EcoRAEE-Admins` | AWS Managed: `PowerUserAccess` |
| **Grupo** | `EcoRAEE-Devs` | `arn:aws:iam::760073506690:group/EcoRAEE-Devs` | Customer Managed: `EcoRAEE-Dev-LeastPrivilege` |
| **Grupo** | `EcoRAEE-Monitoreo` | `arn:aws:iam::760073506690:group/EcoRAEE-Monitoreo` | AWS Managed: `CloudWatchReadOnlyAccess`, `AmazonRDSReadOnlyAccess` |
| **Grupo** | `EcoRAEE-Developers` | `arn:aws:iam::760073506690:group/EcoRAEE-Developers` | Grupo previo (creado `2026-11-24`) |
| **Usuario** | `ecoraee-admin` | `arn:aws:iam::760073506690:user/ecoraee-admin` | Miembro de `EcoRAEE-Admins` |
| **Usuario** | `ecoraee-dev` | `arn:aws:iam::760073506690:user/ecoraee-dev` | Miembro de `EcoRAEE-Devs` |
| **Usuario** | `ecoraee-monitor` | `arn:aws:iam::760073506690:user/ecoraee-monitor` | Miembro de `EcoRAEE-Monitoreo` |
| **Usuario** | `dev-companero` | `arn:aws:iam::760073506690:user/dev-companero` | Usuario previo (creado `2026-11-24`) |
| **Rol** | `ecsTaskExecutionRole` | `arn:aws:iam::760073506690:role/ecsTaskExecutionRole` | Ejecución ECS (ECR, CloudWatch Logs + `ssm:GetParameters` para `/ecoraee/database-url`) |
| **Rol** | `ecoraee-ecs-task-role` | `arn:aws:iam::760073506690:role/ecoraee-ecs-task-role` | Task Role ECS con mínimo privilegio S3 sobre `ecoraee-evidencias-emilio-2026` |
| **Rol** | `EcoRAEE-EC2-S3-Role` | `arn:aws:iam::760073506690:role/EcoRAEE-EC2-S3-Role` | Rol S3 de la instancia EC2 legada |
| **Política Cliente** | `EcoRAEE-Dev-LeastPrivilege` | `arn:aws:iam::760073506690:policy/EcoRAEE-Dev-LeastPrivilege` | **Adjunta (1):** mínimo privilegio S3, ECR, ECS y CloudWatch Logs |
| **Política Cliente** | `EcoRAEE-S3-Evidencias-Policy` | `arn:aws:iam::760073506690:policy/EcoRAEE-S3-Evidencias-Policy` | **Adjunta (2):** acceso a evidencias S3 (creada `2026-11-24`) |
| **Políticas Cliente (sin adjuntar)** | `TestEmilioGithub` y 4 `s3crr_for_s3-bucket-emilio1_*` | `Attachments: 0` | Residuales de pruebas anteriores (octubre 2026); candidatas a limpieza |

### 3.2 AWS Systems Manager (SSM Parameter Store)

| Parámetro | Tipo | Nivel | Versión | Última modificación | Valor |
|---|---|---|---|---|---|
| `/ecoraee/database-url` | `SecureString` | `Standard` | `1` | `2026-12-13` | *[Cifrado — omitido por seguridad]* |

### 3.3 Amazon CloudWatch

#### Log Groups (`/ecs/ms-*`)
| Log Group | Retención | Bytes almacenados |
|---|---|---|
| `/ecs/ms-dispositivos` | `14 días` | `2,237 bytes` |
| `/ecs/ms-trazabilidad` | `14 días` | `817 bytes` |
| `/ecs/ms-evidencias` | `14 días` | `481 bytes` |

#### Alarma de Monitorización
| Alarma | Estado actual | Namespace / Métrica | Condición | Período / Evaluación |
|---|---|---|---|---|
| `EcoRAEE-RDS-HighCPU` | `OK` | `AWS/RDS` · `CPUUtilization` (`ecoraee-db`) | `>= 80%` (Average) | `300 s` · `2` períodos |

---

## 4. Recomendaciones Rápidas de Optimización de Costos

1. **Al terminar tus pruebas o exposición:** escala los 3 servicios ECS a `0` y detén `ecoraee-db` (`aws rds stop-db-instance`) para eliminar el 100% del costo de cómputo por hora.
2. **Instancia EC2 legada (`i-046b3a58848297fe3`):** como el backend ya migró a ECS Fargate, si no la necesitas de respaldo puedes terminarla junto con su volumen EBS de `8 GB` (`vol-0e3ff9b0e7a4695a0`).
3. **Limpieza opcional sin impacto:** existen imágenes sin etiqueta en ECR y 5 políticas IAM sin adjuntar (`TestEmilioGithub` y `s3crr_for_s3-bucket-emilio1_*`) que pueden eliminarse para mantener la cuenta limpia.
