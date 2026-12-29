import Swal from 'sweetalert2';

export const alerts = {
  error: (message: string) =>
    Swal.fire({
      icon: 'error',
      title: 'Algo salió mal',
      text: message,
      confirmButtonColor: '#14161A',
    }),

  success: (message: string) =>
    Swal.fire({
      icon: 'success',
      title: 'Listo',
      text: message,
      confirmButtonColor: '#14161A',
      timer: 1800,
      showConfirmButton: false,
    }),

  confirm: async (message: string, confirmText = 'Sí, continuar') => {
  const result = await Swal.fire({
    icon: 'warning',
    title: '¿Estás seguro?',
    text: message,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#14161A',
    cancelButtonColor: '#9CA3AF',
  });
  return result.isConfirmed;
},
    
};

