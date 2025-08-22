// components/forms/DynamicForm.tsx

import { useForm, type SubmitHandler } from 'react-hook-form';
import { useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { FormField, FormSelect } from '@/components/forms';
import { Button } from '@/components/ui/Button/Button';

// ───────────────── Schema & Types ─────────────────
export const dynamicFormSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  skills: z
    .array(
      z.object({
        name: z.string().min(1, 'Skill name required'),
        level: z.enum(['beginner', 'intermediate', 'advanced']),
      })
    )
    .min(1, 'Al menos una skill requerida'),
});

type DynamicFormValues = z.infer<typeof dynamicFormSchema>;

// ───────────────── Component ─────────────────
export function DynamicSkillsForm() {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DynamicFormValues>({
    resolver: zodResolver(dynamicFormSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      skills: [{ name: '', level: 'beginner' }],
    },
  });

  const { fields, append, remove } = useFieldArray<DynamicFormValues>({
    control,
    name: 'skills',
  });

  const onSubmit: SubmitHandler<DynamicFormValues> = (data) => {
    console.log('Submit DynamicSkillsForm:', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Nombre */}
      <FormField
        label="Nombre"
        {...register('name')}
        error={errors.name?.message}
      />

      {/* Skills */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Skills</h3>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              append({ name: '', level: 'beginner' } as DynamicFormValues['skills'][number])
            }
          >
            Agregar skill
          </Button>
        </div>

        {/* Error a nivel de array (p.ej. min items) */}
        {errors.skills?.message && (
          <p className="text-sm text-red-600" role="alert">
            {errors.skills.message}
          </p>
        )}

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-3">
            <FormField
              label={`Skill ${index + 1}`}
              className="flex-1"
              {...register(`skills.${index}.name`)}
              error={errors.skills?.[index]?.name?.message}
            />

            <FormSelect
              label="Nivel"
              className="w-44"
              {...register(`skills.${index}.level`)}
              options={[
                { value: 'beginner', label: 'Principiante' },
                { value: 'intermediate', label: 'Intermedio' },
                { value: 'advanced', label: 'Avanzado' },
              ]}
              error={errors.skills?.[index]?.level?.message}
            />

            {fields.length > 1 && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => remove(index)}
              >
                Eliminar
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        Guardar
      </Button>
    </form>
  );
}
