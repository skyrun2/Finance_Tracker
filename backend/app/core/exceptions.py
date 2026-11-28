class DomainError(Exception):
    """Base domain exception mapped to HTTP responses at the API boundary."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ResourceNotFoundError(DomainError):
    def __init__(self, message: str = "Resource not found") -> None:
        super().__init__(message, status_code=404)


class UnsupportedFileFormatError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=400)


class FileTooLargeError(DomainError):
    def __init__(self, message: str = "File too large. Maximum 50MB") -> None:
        super().__init__(message, status_code=400)


class DuplicateImportError(DomainError):
    def __init__(self, message: str = "This file has already been imported") -> None:
        super().__init__(message, status_code=409)


class PdfExtractionError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=422)