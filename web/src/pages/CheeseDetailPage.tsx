import { useState } from 'react';
import { Badge, Button, ListGroup } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router';
import { ClientHelper } from '../config/clients/ClientHelper';
import type { Cheese } from '../domain/Cheese/Cheese';
import type { Tasting } from '../domain/Tasting/Tasting';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorAlert } from '../components/ErrorAlert';
import { CheeseTypeBadges } from '../components/CheeseTypeBadges';
import { Loading } from '../components/Loading';
import { Stars } from '../components/Stars';
import { TastingModal } from '../components/TastingModal';
import { milkLabel } from '../constants/cheese';
import {
  useAddTasting,
  useCheese,
  useDeleteCheese,
  useDeleteTasting,
  useUpdateTasting,
} from '../hooks/useCheeses';
import { formatDate, formatPrice, formatRating } from '../utils/format';

export function CheeseDetailPage() {
  const { id = '' } = useParams();
  const { data: cheese, isPending, error } = useCheese(id);

  if (isPending) {
    return <Loading />;
  }
  if (ClientHelper.isNotFound(error)) {
    return (
      <div className="text-center py-5">
        <h1 className="h4">Osten finns inte</h1>
        <Link to="/">Tillbaka till alla ostar</Link>
      </div>
    );
  }
  if (error) {
    return <ErrorAlert error={error} />;
  }
  return <CheeseDetail cheese={cheese} />;
}

function describe(cheese: Cheese): string {
  return [
    cheese.origin,
    cheese.producer,
    cheese.milk &&
      (cheese.milk === 'MIXED' ? 'blandad mjölk' : `${milkLabel(cheese.milk).toLowerCase()}mjölk`),
    cheese.ageMonths != null && `lagrad ${cheese.ageMonths} mån`,
  ]
    .filter(Boolean)
    .join(' · ');
}

type TastingDialog = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; tasting: Tasting };

function CheeseDetail({ cheese }: { cheese: Cheese }) {
  const navigate = useNavigate();
  const deleteCheese = useDeleteCheese();
  const addTasting = useAddTasting(cheese.id);
  const updateTasting = useUpdateTasting();
  const deleteTasting = useDeleteTasting();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dialog, setDialog] = useState<TastingDialog>({ mode: 'closed' });
  const [tastingToDelete, setTastingToDelete] = useState<Tasting | null>(null);

  const closeDialog = () => {
    addTasting.reset();
    updateTasting.reset();
    setDialog({ mode: 'closed' });
  };

  const onDeleteCheese = () =>
    deleteCheese.mutate(cheese.id, { onSuccess: () => navigate('/', { replace: true }) });

  const onDeleteTasting = () => {
    if (tastingToDelete) {
      deleteTasting.mutate(tastingToDelete.id, { onSuccess: () => setTastingToDelete(null) });
    }
  };

  const description = describe(cheese);
  const tastingCount = cheese.tastings.length;

  return (
    <>
      <Link to="/" className="text-body-secondary text-decoration-none small">
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Ostar
      </Link>

      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-3 mt-2 mb-4">
        <div>
          <h1 className="page-title mb-1">{cheese.name}</h1>
          {description && <p className="text-body-secondary mb-0">{description}</p>}
        </div>
        <div className="d-flex gap-2 flex-shrink-0">
          <Link to={`/cheeses/${cheese.id}/edit`} className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-pencil me-1" aria-hidden="true" />
            Ändra
          </Link>
          <Button variant="outline-danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <i className="bi bi-trash me-1" aria-hidden="true" />
            Ta bort
          </Button>
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-4 mb-3">
        <div className="d-flex align-items-center gap-2 fs-5">
          <Stars value={cheese.avgRating} />
          <span className="fw-semibold">{formatRating(cheese.avgRating)}</span>
          <span className="text-body-secondary small">
            {tastingCount === 0
              ? 'Inga provningar än'
              : `snitt av ${tastingCount} ${tastingCount === 1 ? 'provning' : 'provningar'}`}
          </span>
        </div>
        {cheese.wouldBuyAgain != null && (
          <Badge bg={cheese.wouldBuyAgain ? 'success' : 'secondary'} className="fw-medium">
            {cheese.wouldBuyAgain ? 'Skulle köpa igen' : 'Skulle inte köpa igen'}
          </Badge>
        )}
      </div>

      {cheese.types.length > 0 && (
        <div className="mb-5">
          <CheeseTypeBadges types={cheese.types} />
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Provningar</h2>
        <Button size="sm" onClick={() => setDialog({ mode: 'add' })}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Lägg till provning
        </Button>
      </div>

      {tastingCount === 0 ? (
        <p className="text-body-secondary">Skriv ner första gången du provade den.</p>
      ) : (
        <ListGroup variant="flush" className="border-top">
          {cheese.tastings.map((tasting) => (
            <TastingItem
              key={tasting.id}
              tasting={tasting}
              onEdit={() => setDialog({ mode: 'edit', tasting })}
              onDelete={() => setTastingToDelete(tasting)}
            />
          ))}
        </ListGroup>
      )}

      <TastingModal
        show={dialog.mode !== 'closed'}
        tasting={dialog.mode === 'edit' ? dialog.tasting : undefined}
        error={dialog.mode === 'edit' ? updateTasting.error : addTasting.error}
        onSave={(save) =>
          dialog.mode === 'edit'
            ? updateTasting.mutateAsync({ id: dialog.tasting.id, save })
            : addTasting.mutateAsync(save)
        }
        onClose={closeDialog}
      />

      <ConfirmModal
        show={confirmDelete}
        title="Ta bort osten?"
        confirmLabel="Ta bort ost"
        pending={deleteCheese.isPending}
        onConfirm={onDeleteCheese}
        onCancel={() => setConfirmDelete(false)}
      >
        {cheese.name} and its {tastingCount} tasting{tastingCount === 1 ? '' : 's'} will be deleted. This
        can&apos;t be undone.
        <ErrorAlert error={deleteCheese.error} className="mt-3 mb-0" />
      </ConfirmModal>

      <ConfirmModal
        show={tastingToDelete != null}
        title="Ta bort provningen?"
        confirmLabel="Ta bort provning"
        pending={deleteTasting.isPending}
        onConfirm={onDeleteTasting}
        onCancel={() => setTastingToDelete(null)}
      >
        The tasting from {tastingToDelete && formatDate(tastingToDelete.tastedOn)} will be deleted.
        <ErrorAlert error={deleteTasting.error} className="mt-3 mb-0" />
      </ConfirmModal>
    </>
  );
}

interface TastingItemProps {
  tasting: Tasting;
  onEdit: () => void;
  onDelete: () => void;
}

function TastingItem({ tasting, onEdit, onDelete }: TastingItemProps) {
  const details = [tasting.price != null && formatPrice(tasting.price), tasting.whereBought].filter(Boolean);

  return (
    <ListGroup.Item className="px-0 py-3">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div className="flex-grow-1">
          <div className="d-flex flex-wrap align-items-center gap-3 mb-1">
            <span className="fw-semibold">{formatDate(tasting.tastedOn)}</span>
            <Stars value={tasting.rating} />
            {details.length > 0 && <span className="text-body-secondary small">{details.join(' · ')}</span>}
          </div>
          {tasting.notes && (
            <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>
              {tasting.notes}
            </p>
          )}
        </div>
        <div className="d-flex gap-1 flex-shrink-0">
          <Button variant="link" size="sm" className="text-body-secondary" onClick={onEdit}>
            <i className="bi bi-pencil" aria-hidden="true" />
            <span className="visually-hidden">Ändra provningen från {formatDate(tasting.tastedOn)}</span>
          </Button>
          <Button variant="link" size="sm" className="text-body-secondary" onClick={onDelete}>
            <i className="bi bi-trash" aria-hidden="true" />
            <span className="visually-hidden">Ta bort provningen från {formatDate(tasting.tastedOn)}</span>
          </Button>
        </div>
      </div>
    </ListGroup.Item>
  );
}
