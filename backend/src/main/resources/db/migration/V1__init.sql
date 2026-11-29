create table app_user (
    id            uuid primary key,
    username      varchar(100) not null unique,
    password_hash varchar(100) not null,
    created_at    timestamptz  not null default now()
);

create table cheese (
    id              uuid primary key,
    owner_id        uuid         not null references app_user (id) on delete cascade,
    name            varchar(200) not null,
    producer        varchar(200),
    origin          varchar(100),
    milk            varchar(20) check (milk in ('COW', 'GOAT', 'SHEEP', 'BUFFALO', 'MIXED')),
    age_months      integer check (age_months >= 0),
    would_buy_again boolean,
    photo_key       varchar(500),
    created_at      timestamptz  not null default now(),
    updated_at      timestamptz  not null default now()
);

create index cheese_owner_idx on cheese (owner_id);
create index cheese_owner_name_idx on cheese (owner_id, lower(name));

create table cheese_type (
    cheese_id uuid        not null references cheese (id) on delete cascade,
    type      varchar(20) not null check (type in ('FRESH', 'BLOOMY_RIND', 'WASHED_RIND', 'BLUE', 'SEMI_SOFT',
                                                   'SEMI_HARD', 'HARD', 'EXTRA_HARD', 'PASTA_FILATA', 'BRINED',
                                                   'WHEY')),
    primary key (cheese_id, type)
);

create table tasting (
    id           uuid primary key,
    cheese_id    uuid        not null references cheese (id) on delete cascade,
    tasted_on    date        not null default current_date,
    rating       numeric(2, 1) check (rating between 0.5 and 5.0 and rating * 2 = floor(rating * 2)),
    notes        text,
    price        numeric(10, 2) check (price >= 0),
    where_bought varchar(200),
    created_at   timestamptz not null default now()
);

create index tasting_cheese_idx on tasting (cheese_id, tasted_on desc);
