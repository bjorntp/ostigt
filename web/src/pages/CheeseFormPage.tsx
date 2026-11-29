import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Button, Card, Col, Form, Row } from 'react-bootstrap';
import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import { ClientHelper } from '../config/clients/ClientHelper';
import type { Cheese } from '../domain/Cheese/Cheese';
import { ChipGroup } from '../components/ChipGroup';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loading } from '../components/Loading';
import { TastingFields } from '../components/TastingFields';
import { CHEESE_TYPE_OPTIONS, MILK_OPTIONS } from '../constants/cheese';
import type { CheeseFormValues } from '../forms/cheeseForm';
import {
  cheeseFormFrom,
  cheeseFormSchema,
  emptyCheeseForm,
  toSaveCheese,
  toFormField,
} from '../forms/cheeseForm';
import type { TastingFormValues } from '../forms/tastingForm';
import { useCheese, useCreateCheese, useUpdateCheese } from '../hooks/useCheeses';

/** /cheeses/new and /cheeses/:id/edit */
export function CheeseFormPage() {
  const { id } = useParams();
  return id ? <EditCheese id={id} /> : <CheeseForm />;
}

function EditCheese({ id }: { id: string }) {
  const { data, isPending, error } = useCheese(id);
  if (isPending) {
    return <Loading />;
  }
  if (error) {
    return <ErrorAlert error={error} />;
  }
  return <CheeseForm existing={data} />;
}

function CheeseForm({ existing }: { existing?: Cheese }) {
  const navigate = useNavigate();
  const create = useCreateCheese();
  const update = useUpdateCheese(existing?.id ?? '');
  const mutation = existing ? update : create;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheeseFormValues>({
    resolver: zodResolver(cheeseFormSchema),
    defaultValues: existing ? cheeseFormFrom(existing) : emptyCheeseForm(),
  });

  // Show the backend's validation messages next to the matching fields.
  useEffect(() => {
    Object.entries(ClientHelper.getFieldErrors(mutation.error)).forEach(([field, message]) => {
      const formField = toFormField(field);
      if (formField) {
        setError(formField, { message });
      }
    });
  }, [mutation.error, setError]);

  const onSubmit = handleSubmit(async (values) => {
    const saved = await mutation.mutateAsync(toSaveCheese(values, !existing)).catch(() => undefined);
    if (saved) {
      navigate(`/cheeses/${saved.id}`);
    }
  });

  const backTo = existing ? `/cheeses/${existing.id}` : '/';

  return (
    <div className="mx-auto" style={{ maxWidth: '40rem' }}>
      <Link to={backTo} className="text-body-secondary text-decoration-none small">
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        {existing ? existing.name : 'Ostar'}
      </Link>
      <h1 className="page-title mt-2 mb-1">{existing ? 'Ändra ost' : 'Lägg till ost'}</h1>
      <p className="text-body-secondary mb-4">Bara namnet är obligatoriskt.</p>

      {/* Validation errors are shown on the fields instead. */}
      <ErrorAlert error={ClientHelper.isValidationError(mutation.error) ? null : mutation.error} />

      <Form noValidate onSubmit={onSubmit}>
        <Card className="form-card mb-4">
          <Card.Body className="p-4">
            <CheeseFields control={control} register={register} errors={errors} />
          </Card.Body>
        </Card>

        {!existing && (
          <Card className="form-card mb-4">
            <Card.Body className="p-4">
              <h2 className="h6 mb-3">Första provningen</h2>
              <TastingFields
                // The cheese form contains every tasting field, so its form API fits the tasting fields.
                control={control as unknown as Control<TastingFormValues>}
                register={register as unknown as UseFormRegister<TastingFormValues>}
                errors={errors}
                idPrefix="first-tasting"
              />
            </Card.Body>
          </Card>
        )}

        <div className="d-flex align-items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            <i className="bi bi-check-lg me-1" aria-hidden="true" />
            {existing ? 'Spara ändringar' : 'Spara ost'}
          </Button>
          <Link to={backTo} className="text-body-secondary text-decoration-none">
            Avbryt
          </Link>
        </div>
      </Form>
    </div>
  );
}

interface CheeseFieldsProps {
  control: Control<CheeseFormValues>;
  register: UseFormRegister<CheeseFormValues>;
  errors: FieldErrors<CheeseFormValues>;
}

function CheeseFields({ control, register, errors }: CheeseFieldsProps) {
  return (
    <>
      <Form.Group className="mb-3" controlId="name">
        <Form.Label>Ostens namn</Form.Label>
        <Form.Control placeholder="Comté, 24 månader" {...register('name')} isInvalid={!!errors.name} />
        <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label as="div">Mjölk</Form.Label>
        <Controller
          control={control}
          name="milk"
          render={({ field }) => (
            <ChipGroup
              label="Mjölk"
              options={MILK_OPTIONS}
              selected={field.value ? [field.value] : []}
              onToggle={(milk) => field.onChange(field.value === milk ? null : milk)}
            />
          )}
        />
      </Form.Group>

      <Row className="g-3 mb-3">
        <Col sm={4}>
          <Form.Group controlId="origin">
            <Form.Label>Ursprung</Form.Label>
            <Form.Control placeholder="Frankrike" {...register('origin')} isInvalid={!!errors.origin} />
            <Form.Control.Feedback type="invalid">{errors.origin?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col sm={5}>
          <Form.Group controlId="producer">
            <Form.Label>Producent</Form.Label>
            <Form.Control {...register('producer')} isInvalid={!!errors.producer} />
            <Form.Control.Feedback type="invalid">{errors.producer?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col sm={3}>
          <Form.Group controlId="ageMonths">
            <Form.Label>Lagrad (månader)</Form.Label>
            <Form.Control inputMode="numeric" {...register('ageMonths')} isInvalid={!!errors.ageMonths} />
            <Form.Control.Feedback type="invalid">{errors.ageMonths?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label as="div">Typ av ost</Form.Label>
        <Controller
          control={control}
          name="types"
          render={({ field }) => (
            <ChipGroup
              label="Typ av ost"
              options={CHEESE_TYPE_OPTIONS.map(({ value, label, examples }) => ({
                value,
                label,
                hint: examples,
              }))}
              selected={field.value}
              onToggle={(type) =>
                field.onChange(
                  field.value.includes(type) ? field.value.filter((t) => t !== type) : [...field.value, type],
                )
              }
            />
          )}
        />
        <Form.Text>Välj en eller flera. Håll muspekaren över en typ för exempel.</Form.Text>
      </Form.Group>

      <Form.Group>
        <Form.Label as="div">Skulle köpa igen?</Form.Label>
        <Controller
          control={control}
          name="wouldBuyAgain"
          render={({ field }) => (
            <ChipGroup
              label="Skulle köpa igen"
              options={[
                { value: 'yes', label: 'Ja' },
                { value: 'no', label: 'Nej' },
              ]}
              selected={field.value == null ? [] : [field.value ? 'yes' : 'no']}
              onToggle={(answer) => {
                const next = answer === 'yes';
                field.onChange(field.value === next ? null : next);
              }}
            />
          )}
        />
      </Form.Group>
    </>
  );
}
