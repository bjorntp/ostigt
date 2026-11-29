import { Col, Form, InputGroup, Row } from 'react-bootstrap';
import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import type { TastingFormValues } from '../forms/tastingForm';
import { StarRatingInput } from './StarRatingInput';

interface TastingFieldsProps {
  // Shared by the cheese form (first tasting) and the tasting modal, which both contain these fields.
  control: Control<TastingFormValues>;
  register: UseFormRegister<TastingFormValues>;
  errors: FieldErrors<TastingFormValues>;
  idPrefix: string;
}

export function TastingFields({ control, register, errors, idPrefix }: TastingFieldsProps) {
  return (
    <>
      <Form.Group className="mb-3">
        <Form.Label id={`${idPrefix}-rating-label`}>Ditt betyg</Form.Label>
        <div>
          <Controller
            control={control}
            name="rating"
            render={({ field }) => (
              <StarRatingInput
                value={field.value}
                onChange={field.onChange}
                aria-labelledby={`${idPrefix}-rating-label`}
              />
            )}
          />
        </div>
      </Form.Group>

      <Row className="g-3 mb-3">
        <Col sm={4}>
          <Form.Group controlId={`${idPrefix}-tastedOn`}>
            <Form.Label>Provad</Form.Label>
            <Form.Control type="date" {...register('tastedOn')} isInvalid={!!errors.tastedOn} />
            <Form.Control.Feedback type="invalid">{errors.tastedOn?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col sm={4}>
          <Form.Group controlId={`${idPrefix}-price`}>
            <Form.Label>Pris</Form.Label>
            <InputGroup hasValidation>
              <Form.Control inputMode="decimal" {...register('price')} isInvalid={!!errors.price} />
              <InputGroup.Text>kr</InputGroup.Text>
              <Form.Control.Feedback type="invalid">{errors.price?.message}</Form.Control.Feedback>
            </InputGroup>
          </Form.Group>
        </Col>
        <Col sm={4}>
          <Form.Group controlId={`${idPrefix}-whereBought`}>
            <Form.Label>Köpt hos</Form.Label>
            <Form.Control {...register('whereBought')} isInvalid={!!errors.whereBought} />
            <Form.Control.Feedback type="invalid">{errors.whereBought?.message}</Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group controlId={`${idPrefix}-notes`}>
        <Form.Label>Anteckningar</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          placeholder="Kanten, ostmassan, doften, vad du åt den till…"
          {...register('notes')}
          isInvalid={!!errors.notes}
        />
        <Form.Control.Feedback type="invalid">{errors.notes?.message}</Form.Control.Feedback>
      </Form.Group>
    </>
  );
}
