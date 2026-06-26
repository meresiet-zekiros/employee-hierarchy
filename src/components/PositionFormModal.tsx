'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Modal, Button, Select, Alert, TextInput, Textarea } from '@mantine/core';
import { positionSchema } from '@/schemas/positionSchema';
import { PositionFormData, Position } from '@/types';
// FIXED PATH: Points to your functional types repository directory
import { validateReportingStructure } from '@/types/hierarchyRules';
import { AlertCircle } from 'lucide-react';

interface PositionFormModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (data: PositionFormData) => void;
  allPositionsFlat: Position[];
  initialData: Position | null;
  defaultParentId: string | null;
}

export default function PositionFormModal({
  opened,
  onClose,
  onSubmit,
  allPositionsFlat,
  initialData,
  defaultParentId,
}: PositionFormModalProps) {
  const [structuralError, setStructuralError] = useState<string | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PositionFormData>({
    resolver: yupResolver(positionSchema),
    defaultValues: {
      name: '',
      description: '',
      parentId: null,
    },
  });

  useEffect(() => {
    if (opened) {
      setStructuralError(null);
      if (initialData) {
        reset({
          name: initialData.name,
          description: initialData.description,
          parentId: initialData.parentId,
        });
        setSelectedParentId(initialData.parentId);
      } else {
        reset({
          name: '',
          description: '',
          parentId: defaultParentId,
        });
        setSelectedParentId(defaultParentId);
      }
    }
  }, [opened, initialData, defaultParentId, reset]);

  const parentOptions = allPositionsFlat
    .filter((pos) => !initialData || pos.id !== initialData.id)
    .map((pos) => ({ value: pos.id, label: pos.name }));

  const handleParentChange = (value: string | null) => {
    setSelectedParentId(value);
    setValue('parentId', value, { shouldValidate: true, shouldDirty: true });
    setStructuralError(null);
  };

  const handleFormValidationSubmit = (data: PositionFormData) => {
    setStructuralError(null);

    const structuralCheck = validateReportingStructure(data.name, data.parentId, allPositionsFlat);

    if (!structuralCheck.valid) {
      setStructuralError(structuralCheck.reason || 'Structural management mapping error.');
      return;
    }

    onSubmit(data);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initialData ? `Update Position: ${initialData.name}` : 'Add Position Tier'}
      centered
      zIndex={1000}
    >
      <form onSubmit={handleSubmit(handleFormValidationSubmit)} className="space-y-4">
        {structuralError && (
          <Alert icon={<AlertCircle size={16} />} title="Management Structure Rule" color="red" variant="filled" className="rounded-xl">
            {structuralError}
          </Alert>
        )}

        <TextInput
          label="Position Name / Title"
          placeholder="e.g. Chief Technical Officer, Cleaner, Scrum Master"
          error={errors.name?.message}
          disabled={initialData !== null && initialData.parentId === null} 
          {...register('name')}
          onChange={(e) => {
            register('name').onChange(e);
            setStructuralError(null);
          }}
        />

        <Textarea
          label="Role Details / Assignment Notes"
          placeholder="Enter core roles, tasks, or assignment tracking description..."
          error={errors.description?.message}
          {...register('description')}
          minRows={3}
        />

        <Select
          label="Direct Supervisor Reports To"
          placeholder={allPositionsFlat.length === 0 ? "Initial node will auto-designate as Root CEO" : "Select direct supervisor..."}
          data={parentOptions}
          clearable
          searchable
          disabled={allPositionsFlat.length === 0 || (initialData !== null && initialData.parentId === null)}
          value={selectedParentId}
          onChange={handleParentChange}
          maxDropdownHeight={200}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="subtle" color="gray" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl">
            {initialData ? 'Update Position' : 'Create Position'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
