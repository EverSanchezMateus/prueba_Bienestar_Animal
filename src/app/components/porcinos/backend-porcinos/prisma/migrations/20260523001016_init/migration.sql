-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMIN', 'EVALUADOR', 'VISOR');

-- CreateEnum
CREATE TYPE "TipoProduccion" AS ENUM ('REPRODUCTORAS_CRIA', 'LEVANTE_CEBA', 'CICLO_COMPLETO', 'TRASPATIO');

-- CreateEnum
CREATE TYPE "EstratoProductivo" AS ENUM ('TECNIFICADO_COMERCIAL', 'COMERCIAL_INDUSTRIAL', 'COMERCIAL_FAMILIAR', 'TRASPATIO');

-- CreateEnum
CREATE TYPE "NivelBienestar" AS ENUM ('EXCELENTE', 'ALTO', 'MEDIO', 'BAJO');

-- CreateEnum
CREATE TYPE "EstadoEvaluacion" AS ENUM ('EN_PROGRESO', 'COMPLETADA', 'REVISADA');

-- CreateEnum
CREATE TYPE "TipoMedida" AS ENUM ('MBR', 'MBA', 'MBG');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'EVALUADOR',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predios" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "nit" TEXT,
    "departamento" TEXT NOT NULL,
    "municipio" TEXT NOT NULL,
    "direccion" TEXT,
    "propietario" TEXT NOT NULL,
    "telefonoProp" TEXT,
    "tipoProduccion" "TipoProduccion" NOT NULL,
    "estratoProductivo" "EstratoProductivo" NOT NULL,
    "numHembras" INTEGER,
    "numGordos" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "predios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluaciones" (
    "id" SERIAL NOT NULL,
    "predioId" INTEGER NOT NULL,
    "evaluadorId" INTEGER NOT NULL,
    "fechaEvaluacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promedioMBR" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "promedioMBA" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "promedioMBG" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "calificacionGlobal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nivelBienestar" "NivelBienestar" NOT NULL DEFAULT 'BAJO',
    "observacionGeneral" TEXT,
    "estado" "EstadoEvaluacion" NOT NULL DEFAULT 'EN_PROGRESO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evaluaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "indicadores" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "tipo" "TipoMedida" NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipoOpciones" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "indicadores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resultados_indicador" (
    "id" SERIAL NOT NULL,
    "evaluacionId" INTEGER NOT NULL,
    "indicadorId" INTEGER NOT NULL,
    "puntos" INTEGER NOT NULL DEFAULT 0,
    "comentario" TEXT,

    CONSTRAINT "resultados_indicador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "imagenes" (
    "id" SERIAL NOT NULL,
    "resultadoId" INTEGER NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "rutaArchivo" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "tamanoBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "imagenes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "predios_nit_key" ON "predios"("nit");

-- CreateIndex
CREATE UNIQUE INDEX "indicadores_codigo_key" ON "indicadores"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "resultados_indicador_evaluacionId_indicadorId_key" ON "resultados_indicador"("evaluacionId", "indicadorId");

-- AddForeignKey
ALTER TABLE "evaluaciones" ADD CONSTRAINT "evaluaciones_predioId_fkey" FOREIGN KEY ("predioId") REFERENCES "predios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluaciones" ADD CONSTRAINT "evaluaciones_evaluadorId_fkey" FOREIGN KEY ("evaluadorId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resultados_indicador" ADD CONSTRAINT "resultados_indicador_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "evaluaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resultados_indicador" ADD CONSTRAINT "resultados_indicador_indicadorId_fkey" FOREIGN KEY ("indicadorId") REFERENCES "indicadores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "imagenes" ADD CONSTRAINT "imagenes_resultadoId_fkey" FOREIGN KEY ("resultadoId") REFERENCES "resultados_indicador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
