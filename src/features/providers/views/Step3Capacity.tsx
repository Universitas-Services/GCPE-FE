import React from 'react';
import { useProviderForm } from '../context/ProviderFormContext';
import { SharedDatePicker } from '@/components/shared/SharedDatePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// La API espera «Servicio» y «ALTA/MEDIA/BAJA»; aquí solo cambia lo que se ve.
const AREAS = [
  { value: 'Bienes', label: 'Bienes' },
  { value: 'Obras', label: 'Obras' },
  { value: 'Servicio', label: 'Servicios' },
];

const NIVELES = [
  { value: 'ALTA', label: 'Alto' },
  { value: 'MEDIA', label: 'Medio' },
  { value: 'BAJA', label: 'Bajo' },
];

export const Step3Capacity: React.FC = () => {
  const { formData, updateFormData, errors } = useProviderForm();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    // Handle number inputs
    if (name === 'anos_experiencia') {
      const numericValue = value.replace(/\D/g, '');
      updateFormData({
        [name]: numericValue === '' ? undefined : parseInt(numericValue, 10),
      });
      return;
    }
    if (name === 'patrimonio_reportado') {
      const filteredValue = value.replace(/[^0-9.,]/g, '');
      updateFormData({ [name]: filteredValue });
      return;
    }
    updateFormData({ [name]: value });
  };

  return (
    <div className="flex flex-col pb-12">
      <div className="flex flex-col space-y-8">
        {/* Actividad Comercial Principal */}
        <div className="w-full">
          <label className="block form-label-titulos mb-2">
            Actividad comercial principal
          </label>
          <p className="form-label-ejemplo mb-2 mt-1">
            Ejemplo: El objeto principal es la prestación de servicios de
            consultoría...
          </p>
          <Input
            type="text"
            name="actividad_comercial_principal"
            value={(formData.actividad_comercial_principal as string) || ''}
            onChange={handleChange}
            className={`w-full h-10 ${
              errors.actividad_comercial_principal ? 'border-red-500' : ''
            }`}
            placeholder="Escribe la actividad comercial principal del proveedor"
          />
          {errors.actividad_comercial_principal && (
            <p className="text-red-500 text-sm mt-1">
              {errors.actividad_comercial_principal}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
          {/* Área de especialidad */}
          <div>
            <label className="block form-label-titulos mb-2">
              Área de especialidad
            </label>
            <div className="flex space-x-2">
              {AREAS.map(({ value, label }) => (
                <Button
                  key={value}
                  type="button"
                  variant="outline"
                  onClick={() => updateFormData({ area_especialidad: value })}
                  className={`form-label-buttons px-4 py-2 text-sm font-medium ${
                    formData.area_especialidad === value
                      ? 'btn-option-selected'
                      : 'btn-option-unselected'
                  }`}
                >
                  {label}
                </Button>
              ))}
            </div>
            {errors.area_especialidad && (
              <p className="text-red-500 text-sm mt-1">
                {errors.area_especialidad}
              </p>
            )}
          </div>

          {/* Nivel de contratación */}
          <div>
            <label className="block form-label-titulos mb-2">
              Nivel de contratación
            </label>
            <div className="flex space-x-2">
              {NIVELES.map(({ value, label }) => (
                <Button
                  key={value}
                  type="button"
                  variant="outline"
                  onClick={() => updateFormData({ nivel_contratacion: value })}
                  className={`form-label-buttons px-4 py-2 text-sm font-medium ${
                    formData.nivel_contratacion === value
                      ? 'btn-option-selected'
                      : 'btn-option-unselected'
                  }`}
                >
                  {label}
                </Button>
              ))}
            </div>
            {errors.nivel_contratacion && (
              <p className="text-red-500 text-sm mt-1">
                {errors.nivel_contratacion}
              </p>
            )}
          </div>

          {/* Años de experiencia */}
          <div>
            <label className="block form-label-titulos mb-1">
              Años de experiencia comprobable
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              name="anos_experiencia"
              value={formData.anos_experiencia ?? ''}
              onChange={handleChange}
              className={`h-10 ${errors.anos_experiencia ? 'border-red-500' : ''}`}
            />
            {errors.anos_experiencia && (
              <p className="text-red-500 text-sm mt-1">
                {errors.anos_experiencia}
              </p>
            )}
          </div>

          {/* Fecha último estado financiero */}
          <div>
            <label className="block form-label-titulos mb-1">
              Fecha del último estado financiero
            </label>
            <SharedDatePicker
              name="fecha_estado_financiero"
              value={formData.fecha_estado_financiero || ''}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              error={Boolean(errors.fecha_estado_financiero)}
            />
            {errors.fecha_estado_financiero && (
              <p className="text-red-500 text-sm mt-1">
                {errors.fecha_estado_financiero}
              </p>
            )}
          </div>

          {/* Patrimonio Neto Reportado */}
          <div className="md:col-span-2">
            <label className="block form-label-titulos mb-1">
              Patrimonio neto reportado (en dólares)
            </label>
            <p className="form-label-ejemplo mb-2 mt-1">Ejemplo: 0,00</p>
            <Input
              type="text"
              name="patrimonio_reportado"
              value={formData.patrimonio_reportado || ''}
              onChange={handleChange}
              className={`h-10 ${errors.patrimonio_reportado ? 'border-red-500' : ''}`}
            />
            {errors.patrimonio_reportado && (
              <p className="text-red-500 text-sm mt-1">
                {errors.patrimonio_reportado}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
