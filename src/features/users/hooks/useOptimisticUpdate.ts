import { useMutation, useQueryClient } from "@tanstack/react-query";

// Nota: Estos tipos y funciones deben ser importados desde tus archivos de servicio.
// Por ejemplo: `import { updateUser } from "../../services/api/users";`
// Y los tipos de tu API. Por ejemplo: `import { User } from "../../services/api/types";`
interface User {
  id: string;
  name: string;
  // ... otras propiedades de usuario
}

// Suponiendo que updateUser es una función que actualiza los datos en la API
// y devuelve la versión actualizada del usuario.
const updateUser = async (user: Partial<User>): Promise<User> => {
  // Aquí iría tu lógica de petición a la API, por ejemplo con Axios
  // const response = await api.put(`/users/${user.id}`, user);
  // return response.data;
  return new Promise((resolve) => setTimeout(() => resolve(user as User), 500));
};


/**
 * Hook para manejar actualizaciones optimistas de un usuario.
 * Proporciona una experiencia de usuario instantánea mientras la petición de la API
 * se completa en segundo plano.
 */
export const useOptimisticUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    
    // `onMutate` se ejecuta antes de que la función de mutación se dispare.
    onMutate: async (newData: Partial<User>) => {
      // 1. Cancela las queries en curso para evitar que una petición antigua sobrescriba
      // la actualización optimista.
      await queryClient.cancelQueries({ queryKey: ['user', newData.id] });
      
      // 2. Guarda los datos anteriores para poder revertir en caso de error.
      const previousUser = queryClient.getQueryData<User>(['user', newData.id]);
      
      // 3. Actualiza optimísticamente los datos en el cache.
      queryClient.setQueryData<User>(['user', newData.id], (old) => {
        // Devuelve una nueva versión de los datos fusionando los antiguos con los nuevos.
        return old ? { ...old, ...newData } : (newData as User);
      });

      // 4. Devuelve un contexto con los datos previos para que estén disponibles
      // en las funciones `onError` y `onSettled`.
      return { previousUser };
    },
    
    // `onError` se dispara si la mutación falla.
    onError: (err, newData, context) => {
      console.error("Error en la actualización optimista:", err);
      // Revierte los datos a su estado previo utilizando el contexto guardado.
      queryClient.setQueryData(
        ['user', newData.id], 
        context?.previousUser
      );
    },
    
    // `onSettled` se dispara tanto si la mutación fue exitosa como si falló.
    onSettled: (_data, _error, variables) => {
      // Invalida la query para el usuario específico y la lista completa de usuarios.
      // Esto fuerza a `react-query` a hacer un "refetch" y sincronizar el estado.
      queryClient.invalidateQueries({ queryKey: ['user', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};