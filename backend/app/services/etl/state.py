import uuid
from dataclasses import dataclass, field

from app.models import Bank, Category, Counterparty, CounterpartyAccount, Provider, Subcategory
from app.services.name_matcher import StreamingNameMatcher
from app.services.bank_matcher import NigerianBankMatcher


@dataclass
class ClassificationDataState:
    categories: dict[str, Category | None] = field(default_factory=dict)
    subcategories: dict[str, Subcategory | None] = field(default_factory=dict)
    banks: dict[str, Bank | None] = field(default_factory=dict)
    providers: dict[str, Provider | None] = field(default_factory=dict)
    counterparties: dict[str, Counterparty | None] = field(default_factory=dict)
    counterparty_accs: dict[str, CounterpartyAccount | None] = field(default_factory=dict)
    name_matcher: StreamingNameMatcher = field(default_factory=StreamingNameMatcher)
    bank_matcher: NigerianBankMatcher = field(default_factory=NigerianBankMatcher)

    # Newly created ORM instances waiting to be flushed to the DB session
    new_subcategories: list[Subcategory] = field(default_factory=list)
    new_banks: list[Bank] = field(default_factory=list)
    new_providers: list[Provider] = field(default_factory=list)
    new_counterparties: list[Counterparty] = field(default_factory=list)
    new_counterparty_accs: list[CounterpartyAccount] = field(default_factory=list)

    

    def get_or_create_subcategory(self, name: str, category_id: str) -> Subcategory:
        key = name.casefold()
        sc = self.subcategories.get(key)
        if sc is None:
            sc = Subcategory(
                id=str(uuid.uuid4()),
                category_id=category_id,
                name=key,
            )
            self.subcategories[key] = sc
            self.new_subcategories.append(sc)
        return sc

    def get_or_create_bank(self, name: str) -> Bank:
        key = name.casefold()
        bank = self.banks.get(key)
        if bank is None:
            bank = Bank(
                id=str(uuid.uuid4()),
                name=key,
                slug=key.replace(" ", "-"),
            )
            self.banks[key] = bank
            self.new_banks.append(bank)
        return bank

    def get_or_create_provider(self, name: str, provider_type: str = "BILLER") -> Provider:
        key = name.casefold()
        provider = self.providers.get(key)
        if provider is None:
            provider = Provider(
                id=str(uuid.uuid4()),
                name=key,
                slug=key.replace(" ", "-"),
                provider_type=provider_type,
            )
            self.providers[key] = provider
            self.new_providers.append(provider)
        return provider

    def get_or_create_counterparty(self, name: str) -> Counterparty:
        key = name.casefold()
        cp = self.counterparties.get(key)
        if cp is None:
            cp = Counterparty(
                id=str(uuid.uuid4()),
                name=key,
            )
            self.counterparties[key] = cp
            self.new_counterparties.append(cp)
        return cp

    def resolve_account_name(self,raw_name: str) -> str:
        # 1. Normalize/fuzzy-match against names already seen in this classification run
        canonical_name = self.name_matcher.resolve(raw_name)

        # 2. Reuse the cached Counterparty object if already fetched/created
        if canonical_name in self.counterparties:
            return self.counterparties[canonical_name].name

        return canonical_name
    
    def resolve_bank_name(self,raw_name: str) -> str:
        # 1. Normalize/fuzzy-match against banks already seen in this classification run
        canonical_name = self.bank_matcher.resolve(raw_name)

        # 2. Reuse the cached Bank object if already fetched/created
        if canonical_name in self.banks:
            return self.banks[canonical_name].name

        return canonical_name
    
    def get_or_create_account(
        self,
        identifier: str,
        counterparty_id: str,
        account_type: str,
        bank: Bank | None = None,
        provider: Provider | None = None,
    ) -> CounterpartyAccount | None:
        if not bank and not provider:
            return None
        org_id = bank.id if bank else provider.id
        cache_key = f"{identifier.casefold()}|{org_id}"
        cpa = self.counterparty_accs.get(cache_key)

        if cpa is None:
            cpa = CounterpartyAccount(
                id=str(uuid.uuid4()),
                counterparty_id=counterparty_id,
                identifier=identifier.casefold(),
                bank_id=bank.id if bank else None,
                provider_id=provider.id if provider else None,
                account_type=account_type,
            )
            self.counterparty_accs[cache_key] = cpa
            self.new_counterparty_accs.append(cpa)

        return cpa