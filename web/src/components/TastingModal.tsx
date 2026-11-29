import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import type { SaveTasting } from '../domain/Tasting/SaveTasting';
import type { Tasting } from '../domain/Tasting/Tasting';
import type { TastingFormValues } from '../forms/tastingForm';
import { emptyTastingForm, tastingFormFrom, tastingFormSchema, toSaveTasting } from '../forms/tastingForm';
import { ErrorAlert } from './ErrorAlert';
import { TastingFields } from './TastingFields';

interface TastingModalProps {
  show: boolean;
  /** Set when editing; omitted when adding a new tasting. */
  tasting?: Tasting;
  error: unknown;
  onSave: (save: SaveTasting) => Promise<unknown>;
  onClose: () => void;
}

export function TastingModal({ show, tasting, error, onSave, onClose }: TastingModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TastingFormValues>({
    resolver: zodResolver(tastingFormSchema),
    defaultValues: emptyTastingForm(),
  });

  useEffect(() => {
    if (show) {
      reset(tasting ? tastingFormFrom(tasting) : emptyTastingForm());
    }
  }, [show, tasting, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const saved = await onSave(toSaveTasting(values)).catch(() => undefined);
    if (saved) {
      onClose();
    }
  });

  return (
    <Modal show={show} onHide={onClose} size="lg" centered>
      <Form noValidate onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">
            {tasting ? 'Ändra provning' : 'Lägg till provning'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ErrorAlert error={error} />
          <TastingFields control={control} register={register} errors={errors} idPrefix="tasting" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="link" className="text-body-secondary" onClick={onClose}>
            Avbryt
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Spara provning
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
