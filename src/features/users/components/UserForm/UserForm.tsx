// features/users/components/UserForm.tsx
import { z } from "zod";
import { useFormValidation } from "@/hooks/useFormValidation";
import { FormField, FormSelect } from "@components/forms";
import { Button } from "@/components/ui/Button/Button";
import type { SubmitHandler } from "react-hook-form";

// Schema de validación robusto
const userFormSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "Nombre requerido")
      .max(50, "Nombre muy largo")
      .regex(/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]+$/, "Solo letras y espacios"),
    lastName: z.string().min(1, "Apellido requerido").max(50, "Apellido muy largo"),
    email: z.string().email("Email inválido").min(1, "Email requerido"),
    phone: z
      .string()
      .regex(/^\+?[1-9]\d{8,14}$/, "Teléfono inválido")
      .optional()
      .or(z.literal("")),
    age: z
      .number()
      .int("Debe ser un número entero")
      .min(18, "Debe ser mayor de edad")
      .max(100, "Edad inválida"),
    role: z.enum(["admin", "user", "moderator"]),
    bio: z.string().max(500, "Biografía muy larga").optional(),
    website: z.string().url("URL inválida").optional().or(z.literal("")),
    preferences: z.object({
      newsletter: z.boolean().default(false),
      notifications: z.boolean().default(true),
      theme: z.enum(["light", "dark", "system"]).default("system"),
    }),
    terms: z.boolean().refine(val => val, "Debes aceptar los términos"),
  })
  .refine(
    data => (data.role === "admin" ? !!data.phone : true),
    { message: "Los administradores deben tener teléfono", path: ["phone"] },
  );

// --- CORRECCIÓN: Agregar 'export' para que el tipo sea accesible desde otros archivos ---
export type UserFormData = z.infer<typeof userFormSchema>;

interface UserFormProps {
  initialData?: Partial<UserFormData>;
  onSubmit: (data: UserFormData) => void;
  isLoading?: boolean;
}

export function UserForm({ initialData, onSubmit, isLoading }: UserFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    getFieldError,
    formState: { errors, isDirty },
  } = useFormValidation<UserFormData>(userFormSchema, {
    defaultValues: {
      preferences: {
        newsletter: false,
        notifications: true,
        theme: "system",
      },
      ...initialData,
    } as Partial<UserFormData>,
  });

  const selectedRole = watch("role");

  const handleFormSubmit: SubmitHandler<UserFormData> = (data) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Información personal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Nombre"
          {...register("firstName")}
          error={getFieldError("firstName")}
          required
        />
        <FormField
          label="Apellido"
          {...register("lastName")}
          error={getFieldError("lastName")}
          required
        />
      </div>

      <FormField
        label="Email"
        type="email"
        {...register("email")}
        error={getFieldError("email")}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Teléfono"
          type="tel"
          {...register("phone")}
          error={getFieldError("phone")}
          required={selectedRole === "admin"}
          helper={selectedRole === "admin" ? "Requerido para administradores" : undefined}
        />
        <FormField
          label="Edad"
          type="number"
          {...register("age", { valueAsNumber: true })}
          error={getFieldError("age")}
          required
        />
      </div>

      <FormSelect
        label="Rol"
        {...register("role")}
        error={getFieldError("role") || (errors.role?.message && "Selecciona un rol")}
        placeholder="Selecciona un rol..."
        options={[
          { value: "user", label: "Usuario" },
          { value: "moderator", label: "Moderador" },
          { value: "admin", label: "Administrador" },
        ]}
        required
      />

      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">
          Biografía
        </label>
        <textarea
          {...register("bio")}
          rows={4}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Cuéntanos sobre ti..."
        />
        {getFieldError("bio") && <p className="text-sm text-red-600">{getFieldError("bio")}</p>}
      </div>

      <FormField
        label="Sitio web"
        type="url"
        {...register("website")}
        error={getFieldError("website")}
      />

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="terms"
          {...register("terms")}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="terms" className="text-sm text-gray-900">
          Acepto los términos y condiciones
        </label>
      </div>
      {getFieldError("terms") && (
        <p className="text-sm text-red-600">{getFieldError("terms")}</p>
      )}

      <Button
        type="submit"
        loading={isLoading}
        disabled={isLoading || !isDirty}
        className="w-full"
      >
        Guardar
      </Button>
    </form>
  );
}