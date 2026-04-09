namespace sap.capire.bookshop;

// Definición de procedimientos usando CDS
type BookOutput {
    ID            : Integer;
    title         : String(111);
    descr         : String(1111);
    author_ID     : Integer;
    genre_ID      : Integer;
    stock         : Integer;
    price         : Decimal(9, 2);
    currency_code : String(3);
}

entity GetBooks {
    books : array of BookOutput;
}

entity GetBookById {
    book_id : Integer;
    book    : array of BookOutput;
}

entity CreateBook {
    title         : String(111);
    descr         : String(1111);
    author_id     : Integer;
    genre_id      : Integer;
    stock         : Integer;
    price         : Decimal(9, 2);
    currency_code : String(3);
    new_id        : Integer;
}

entity UpdateBook {
    book_id       : Integer;
    title         : String(111);
    descr         : String(1111);
    author_id     : Integer;
    genre_id      : Integer;
    stock         : Integer;
    price         : Decimal(9, 2);
    currency_code : String(3);
    success       : Boolean;
}

entity DeleteBook {
    book_id : Integer;
    success : Boolean;
}
