import re
from rapidfuzz import fuzz, process
from app.lib.constants import BANK_NOISE_TOKENS, CANONICAL_BANKS


def normalize_bank_text(raw: str, strip_noise: bool = True) -> str:
    if not raw:
        return ""
    # Split CamelCase ("AccessBank" -> "Access Bank", "GTBank" -> "GT Bank")
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", raw)
    s = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", s)
    # Remove punctuation/hyphens and lowercase
    s = re.sub(r"[^a-zA-Z0-9\s]", " ", s).lower()
    tokens = s.split()

    if strip_noise:
        core_tokens = [t for t in tokens if t not in BANK_NOISE_TOKENS]
        # Keep original tokens if stripping removes everything (e.g., "The Bank")
        if core_tokens:
            tokens = core_tokens

    return " ".join(tokens)


class NigerianBankMatcher:
    def __init__(self, threshold: float = 84.0):
        self.threshold = threshold
        self.exact_lookup: dict[str, str] = {}
        self.fuzzy_choices: dict[str, str] = {}  # normalized_alias -> canonical_name

        for canonical, aliases in CANONICAL_BANKS.items():
            for alias in [canonical, *aliases]:
                full_norm = normalize_bank_text(alias, strip_noise=False)
                core_norm = normalize_bank_text(alias, strip_noise=True)
                self.exact_lookup[full_norm] = canonical
                self.exact_lookup[core_norm] = canonical
                self.fuzzy_choices[core_norm] = canonical

        self._choice_keys = list(self.fuzzy_choices.keys())

    def resolve(self, raw_bank: str) -> str:
        if not raw_bank or not raw_bank.strip():
            return raw_bank

        full_norm = normalize_bank_text(raw_bank, strip_noise=False)
        core_norm = normalize_bank_text(raw_bank, strip_noise=True)

        # 1. O(1) exact alias/acronym match
        if full_norm in self.exact_lookup:
            return self.exact_lookup[full_norm]
        if core_norm in self.exact_lookup:
            return self.exact_lookup[core_norm]

        # 2. Fuzzy match against stripped core bank names (handles typos like "Garantee Trust")
        if len(core_norm) >= 4:
            match = process.extractOne(
                core_norm,
                self._choice_keys,
                scorer=fuzz.WRatio,
                score_cutoff=self.threshold,
            )
            if match:
                matched_key = match[0]
                canonical = self.fuzzy_choices[matched_key]
                # Cache for O(1) repeat lookups
                self.exact_lookup[core_norm] = canonical
                return canonical

        # 3. Fallback for unknown MFBs / unseeded institutions
        return " ".join(w.capitalize() for w in full_norm.split())