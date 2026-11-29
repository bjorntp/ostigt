package app.ostigt.cheese.domain;

/**
 * The family a cheese belongs to. A cheese can have several (Provolone is both pasta filata and hard).
 * Declared from soft to hard, then special groups; lists of types are returned in this order.
 */
public enum CheeseType {
    FRESH,
    BLOOMY_RIND,
    WASHED_RIND,
    BLUE,
    SEMI_SOFT,
    SEMI_HARD,
    HARD,
    EXTRA_HARD,
    PASTA_FILATA,
    BRINED,
    WHEY
}
