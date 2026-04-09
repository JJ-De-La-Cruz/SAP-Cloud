const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {
  const { Books } = this.entities;
  const db = await cds.connect.to("db");

  // Servicio OData estándar para Books
  this.read(Books);
  this.create(Books);
  this.update(Books);
  this.delete(Books);

  // READ - Obtener todos los libros
  this.on("getBooks", async () => {
    try {
      const result = await db.run('CALL "sap.capire.bookshop.getBooks"(?)');
      return result.books || [];
    } catch (error) {
      console.error("Error al obtener libros:", error);
      throw error;
    }
  });

  // READ - Obtener un libro por ID
  this.on("getBookById", async (req) => {
    const { bookId } = req.data;
    try {
      const result = await db.run(
        'CALL "sap.capire.bookshop.getBookById"(?, ?)',
        [bookId]
      );
      return result.book && result.book.length > 0 ? result.book[0] : {};
    } catch (error) {
      console.error(`Error al obtener libro ID ${bookId}:`, error);
      throw error;
    }
  });

  // CREATE - Crear un nuevo libro
  this.on("createBook", async (req) => {
    const { title, descr, author_id, genre_id, stock, price, currency_code } =
      req.data;
    try {
      const result = await db.run(
        'CALL "sap.capire.bookshop.createBook"(?, ?, ?, ?, ?, ?, ?, ?)',
        [title, descr, author_id, genre_id, stock, price, currency_code]
      );
      return { new_id: result.new_id };
    } catch (error) {
      console.error("Error al crear libro:", error);
      throw error;
    }
  });

  // UPDATE - Actualizar un libro existente
  this.on("updateBook", async (req) => {
    const {
      book_id,
      title,
      descr,
      author_id,
      genre_id,
      stock,
      price,
      currency_code,
    } = req.data;
    try {
      const result = await db.run(
        'CALL "sap.capire.bookshop.updateBook"(?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          book_id,
          title,
          descr,
          author_id,
          genre_id,
          stock,
          price,
          currency_code,
        ]
      );
      return { success: result.success === 1 };
    } catch (error) {
      console.error(`Error al actualizar libro ID ${book_id}:`, error);
      throw error;
    }
  });

  // DELETE - Eliminar un libro
  this.on("deleteBook", async (req) => {
    const { book_id } = req.data;
    try {
      const result = await db.run(
        'CALL "sap.capire.bookshop.deleteBook"(?, ?)',
        [book_id]
      );
      return { success: result.success === 1 };
    } catch (error) {
      console.error(`Error al eliminar libro ID ${book_id}:`, error);
      throw error;
    }
  });
});
