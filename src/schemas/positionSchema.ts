import * as yup from 'yup';

export const positionSchema = yup.object({
  name: yup
    .string()
    .required('Position name is required')
    .min(2, 'Name must be at least 2 characters long')
    .max(50, 'Name cannot exceed 50 characters'),
  description: yup
    .string()
    .required('Description is required')
    .min(5, 'Description must be at least 5 characters long'),
  parentId: yup
    .string()
    .nullable()
    .defined()
}).required();
