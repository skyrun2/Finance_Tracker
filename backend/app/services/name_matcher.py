import re
from rapidfuzz import fuzz

JUNK_TOKENS = {"null", "undefined", "na", "n", "a", "none", "nil"}

def get_clean_tokens(raw: str) -> list[str]:
    if not raw:
        return []
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", raw)
    s = re.sub(r"[^a-zA-Z0-9\s]", " ", s).lower()
    tokens = [t for t in s.split() if t not in JUNK_TOKENS]
    return sorted(tokens)

def format_canonical(raw: str) -> str:
    """Tidies up the first-seen name (strips 'null', splits CamelCase) before saving it."""
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", raw)
    s = re.sub(r"[^a-zA-Z0-9\s-]", " ", s)
    words = [w for w in s.split() if w.lower() not in JUNK_TOKENS]
    return " ".join(words).title()

def subset_token_score(tokens1: list[str], tokens2: list[str]) -> float:
    shorter, longer = (tokens1, tokens2) if len(tokens1) <= len(tokens2) else (tokens2, tokens1)
    if len(shorter) < 2 or len(shorter) == len(longer):
        return 0.0

    matched_scores = []
    available_longer = longer.copy()

    for s_tok in shorter:
        best_score, best_idx = 0.0, -1
        for idx, l_tok in enumerate(available_longer):
            score = fuzz.ratio(s_tok, l_tok)
            if score > best_score:
                best_score, best_idx = score, idx
        if best_idx != -1:
            matched_scores.append(best_score)
            available_longer.pop(best_idx)
    # Guard: if any token in the shorter name failed to match at all, it's not a subset
    if len(matched_scores) < len(shorter):
        return 0.0
    return (sum(matched_scores) / len(matched_scores)) * 0.98

def compute_similarity(t1: list[str], n1: str, c1: str, t2: list[str], n2: str, c2: str) -> float:
    spaced = fuzz.token_sort_ratio(n1, n2)
    spaceless = fuzz.ratio(c1, c2)
    subset = subset_token_score(t1, t2)
    return max(spaced, spaceless, subset)


class StreamingNameMatcher:
    def __init__(self, threshold: float = 85.0):
        self.threshold = threshold
        self.exact_cache: dict[str, str] = {}
        self.registry: list[tuple[str, list[str], str, str]] = []

    def resolve(self, raw_name: str) -> str:
        """Returns the canonical name to use for this record."""
        tokens = get_clean_tokens(raw_name)
        if not tokens:
            return raw_name

        spaced = " ".join(tokens)
        compact = "".join(tokens)

        # 1. Fast O(1) lookup
        if spaced in self.exact_cache:
            return self.exact_cache[spaced]

        # 2. Fuzzy scan against active session registry
        best_match = None
        best_score = 0.0

        for canonical, reg_tokens, reg_spaced, reg_compact in self.registry:
            if abs(len(compact) - len(reg_compact)) > max(len(compact), len(reg_compact)) * 0.6:
                continue

            score = compute_similarity(tokens, spaced, compact, reg_tokens, reg_spaced, reg_compact)
            if score > best_score:
                best_score = score
                best_match = canonical
                if best_score >= 99.0:
                    break

        if best_match and best_score >= self.threshold:
            self.exact_cache[spaced] = best_match
            return best_match

        # 3. First occurrence: format cleanly, save in RAM, and return
        canonical = format_canonical(raw_name)
        self.exact_cache[spaced] = canonical
        self.registry.append((canonical, tokens, spaced, compact))
        return canonical


