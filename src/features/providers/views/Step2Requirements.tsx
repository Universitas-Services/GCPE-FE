import React from 'react';
import { useProviderForm } from '../context/ProviderFormContext';
import { Button } from '@/components/ui/button';

export const Step2Requirements: React.FC = () => {
  const { formData, updateFormData, errors } = useProviderForm();
  const faltanRespuestas =
    Boolean(errors.tiene_rnc) ||
    Boolean(errors.tiene_solvencia_laboral) ||
    Boolean(errors.tiene_licencia_municipal);

  const handleBooleanChange = (name: string, value: boolean) => {
    updateFormData({ [name]: value });
  };

  const BooleanGroup = ({
    label,
    name,
    value,
  }: {
    label: string;
    name: string;
    value?: boolean;
  }) => (
    <div className="mb-6">
      <label className="block form-label-titulos leading-4 mb-4">{label}</label>
      <div className="flex space-x-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleBooleanChange(name, true)}
          className={`px-8 py-3 form-label-buttons ${
            value === true ? 'btn-option-selected' : 'btn-option-unselected'
          }`}
          size="lg"
        >
          Sí
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleBooleanChange(name, false)}
          className={`px-8 py-3 form-label-buttons ${
            value === false ? 'btn-option-selected' : 'btn-option-unselected'
          }`}
          size="lg"
        >
          No
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full flex-grow">
      <div className="flex-grow flex flex-col justify-center space-y-8 max-w-2xl mx-auto w-full form-label-titulos">
        <BooleanGroup
          label="¿El proveedor está inscrito en el Registro Nacional de Contratistas (RNC)?"
          name="tiene_rnc"
          value={formData.tiene_rnc}
        />

        <BooleanGroup
          label="¿El proveedor tiene solvencia laboral vigente?"
          name="tiene_solvencia_laboral"
          value={formData.tiene_solvencia_laboral}
        />

        <BooleanGroup
          label="¿El proveedor tiene licencia de funcionamiento municipal vigente?"
          name="tiene_licencia_municipal"
          value={formData.tiene_licencia_municipal}
        />

        {faltanRespuestas && (
          <p role="alert" className="text-red-500 text-sm text-center">
            Debes llenar todos los campos del formulario.
          </p>
        )}
      </div>
    </div>
  );
};
