import { useEffect, useState } from 'react';
import { Button, Form, InputGroup, Table } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { CheeseFilter } from '../domain/Cheese/CheeseFilter';
import { EMPTY_CHEESE_FILTER } from '../domain/Cheese/CheeseFilter';
import type { CheeseSummary } from '../domain/Cheese/CheeseSummary';
import type { CheeseType } from '../domain/Cheese/CheeseType';
import type { Milk } from '../domain/Cheese/Milk';
import { ChipGroup } from '../components/ChipGroup';
import { ErrorAlert } from '../components/ErrorAlert';
import { CheeseTypeBadges } from '../components/CheeseTypeBadges';
import { Loading } from '../components/Loading';
import { Stars } from '../components/Stars';
import {
  CHEESE_TYPE_OPTIONS,
  MILK_OPTIONS,
  SORT_OPTIONS,
  isCheeseType,
  isMilk,
  isSort,
  milkLabel,
} from '../constants/cheese';
import { useCheeseList } from '../hooks/useCheeses';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatRating } from '../utils/format';

const ALL = 'ALL';

/** The filter lives in the URL, so a filtered view can be bookmarked and survives reloads. */
function useFilterParams() {
  const [params, setParams] = useSearchParams();
  const milk = params.get('milk');
  const sort = params.get('sort');
  const filter: CheeseFilter = {
    query: params.get('q') ?? '',
    milk: isMilk(milk) ? milk : null,
    types: params.getAll('type').filter(isCheeseType),
    sort: isSort(sort) ? sort : EMPTY_CHEESE_FILTER.sort,
  };

  const update = (change: Partial<CheeseFilter>) => {
    const next = { ...filter, ...change };
    const query = new URLSearchParams();
    if (next.query) {
      query.set('q', next.query);
    }
    if (next.milk) {
      query.set('milk', next.milk);
    }
    next.types.forEach((type) => query.append('type', type));
    if (next.sort !== EMPTY_CHEESE_FILTER.sort) {
      query.set('sort', next.sort);
    }
    setParams(query, { replace: true });
  };

  return { filter, update, clear: () => setParams({}, { replace: true }) };
}

export function CheeseListPage() {
  const { filter, update, clear } = useFilterParams();
  const [search, setSearch] = useState(filter.query);
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    if (debouncedSearch !== filter.query) {
      update({ query: debouncedSearch });
    }
    // Only react to the debounced text, not to every filter change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const list = useCheeseList(filter);
  const all = useCheeseList(EMPTY_CHEESE_FILTER);

  const total = all.data?.length ?? 0;
  const hasFilters = Boolean(filter.query || filter.milk || filter.types.length);

  const toggleType = (type: CheeseType) => {
    const current = filter.types;
    update({ types: current.includes(type) ? current.filter((t) => t !== type) : [...current, type] });
  };

  const clearAll = () => {
    setSearch('');
    clear();
  };

  if (all.isPending) {
    return <Loading />;
  }
  if (all.error) {
    return <ErrorAlert error={all.error} />;
  }
  if (total === 0) {
    return <EmptyJournal />;
  }

  return (
    <>
      <div className="d-flex align-items-end gap-3 mb-4">
        <h1 className="page-title mb-0">Ostar</h1>
        <span className="text-body-secondary fs-5 mb-1">{total}</span>
      </div>

      <div className="d-flex flex-column gap-3 mb-4">
        <div className="d-flex flex-column flex-sm-row gap-2">
          <InputGroup>
            <InputGroup.Text className="bg-white">
              <i className="bi bi-search" aria-hidden="true" />
            </InputGroup.Text>
            <Form.Control
              type="search"
              aria-label="Sök ostar"
              placeholder="Sök på namn, ursprung eller producent"
              className="border-start-0"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputGroup>
          <Form.Select
            aria-label="Sortering"
            className="w-auto"
            value={filter.sort}
            onChange={(event) =>
              update({ sort: isSort(event.target.value) ? event.target.value : EMPTY_CHEESE_FILTER.sort })
            }
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="filter-label">Mjölk</span>
          <ChipGroup<Milk | typeof ALL>
            label="Filtrera på mjölk"
            options={[{ value: ALL, label: 'Alla' }, ...MILK_OPTIONS]}
            selected={[filter.milk ?? ALL]}
            onToggle={(value) => update({ milk: value === ALL || value === filter.milk ? null : value })}
          />
        </div>

        <div className="d-flex align-items-start gap-2">
          <span className="filter-label pt-1">Typ</span>
          <ChipGroup
            label="Filtrera på typ"
            options={CHEESE_TYPE_OPTIONS.map(({ value, label, examples }) => ({
              value,
              label,
              hint: examples,
            }))}
            selected={filter.types}
            onToggle={toggleType}
          />
          {hasFilters && (
            <Button variant="link" size="sm" className="ms-auto text-nowrap" onClick={clearAll}>
              Rensa
            </Button>
          )}
        </div>
      </div>

      <ErrorAlert error={list.error} />
      {list.data && list.data.length === 0 ? (
        <div className="text-center text-body-secondary py-5">
          <p className="mb-2">Inga ostar matchar filtren.</p>
          <Button variant="link" onClick={clearAll}>
            Rensa filter
          </Button>
        </div>
      ) : (
        <CheeseTable cheeses={list.data ?? []} />
      )}

      <div className="d-flex justify-content-between align-items-center text-body-secondary small mt-3">
        <span>
          {list.data?.length ?? 0} av {total} ostar
        </span>
      </div>
    </>
  );
}

function CheeseTable({ cheeses }: { cheeses: CheeseSummary[] }) {
  const navigate = useNavigate();
  return (
    <Table hover responsive className="cheese-table align-middle mb-0">
      <thead>
        <tr>
          <th scope="col">Namn</th>
          <th scope="col" className="d-none d-md-table-cell">
            Mjölk
          </th>
          <th scope="col" className="d-none d-md-table-cell">
            Typ
          </th>
          <th scope="col" className="text-end">
            Betyg
          </th>
        </tr>
      </thead>
      <tbody>
        {cheeses.map((cheese) => (
          // The row is clickable for convenience; the name link is the accessible way in.
          <tr key={cheese.id} onClick={() => navigate(`/cheeses/${cheese.id}`)}>
            <td>
              <Link to={`/cheeses/${cheese.id}`} className="cheese-name" onClick={(e) => e.stopPropagation()}>
                {cheese.name}
              </Link>
              <div className="text-body-secondary small">
                {[cheese.origin, cheese.producer].filter(Boolean).join(' · ') || ' '}
              </div>
            </td>
            <td className="d-none d-md-table-cell">{milkLabel(cheese.milk)}</td>
            <td className="d-none d-md-table-cell">
              <CheeseTypeBadges types={cheese.types} />
            </td>
            <td className="text-end text-nowrap">
              <Stars value={cheese.avgRating} />
              <span className="rating-score d-inline-block ms-2">{formatRating(cheese.avgRating)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function EmptyJournal() {
  return (
    <div className="text-center py-5">
      <h1 className="page-title mb-2">Din ostdagbok är tom</h1>
      <p className="text-body-secondary mb-4">Lägg till den första osten du vill minnas.</p>
      <Link to="/cheeses/new" className="btn btn-primary">
        <i className="bi bi-plus-lg me-1" aria-hidden="true" />
        Lägg till ost
      </Link>
    </div>
  );
}
