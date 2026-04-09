using {sap.capire.bookshop as my} from '../db/schema';
using { sap.common.Currencies } from '@sap/cds/common';

//service AdminService @(requires:'authenticated-user') {
service AdminService {
  entity Books   as projection on my.Books;
  entity Authors as projection on my.Authors;
  entity Genres  as projection on my.Genres;
  entity SupportedCurrencies as projection on Currencies;

  // Acciones para CRUD usando procedimientos almacenados
  function getBooks()                         returns array of {
    ID : Integer;
    title : String;
    descr : String;
    author_ID : Integer;
    genre_ID : Integer;
    stock : Integer;
    price : Decimal(9, 2);
    currency_code : String;
  };

  function getBookById(bookId : Integer)      returns {
    ID : Integer;
    title : String;
    descr : String;
    author_ID : Integer;
    genre_ID : Integer;
    stock : Integer;
    price : Decimal(9, 2);
    currency_code : String;
  };

  action   createBook(title : String,
                      descr : String,
                      author_id : Integer,
                      genre_id : Integer,
                      stock : Integer,
                      price : Decimal(9, 2),
                      currency_code : String) returns {
    new_id : Integer
  };

  action   updateBook(book_id : Integer,
                      title : String,
                      descr : String,
                      author_id : Integer,
                      genre_id : Integer,
                      stock : Integer,
                      price : Decimal(9, 2),
                      currency_code : String) returns {
    success : Boolean
  };

  action   deleteBook(book_id : Integer)      returns {
    success : Boolean
  };
}
