using {AdminService} from '../../srv/admin-service';

annotate AdminService.Books with @(UI: {
  HeaderInfo         : {
    TypeName      : 'Libro',
    TypeNamePlural: 'Libros',
    Title         : {Value: title},
    Description   : {Value: descr}
  },
  SelectionFields    : [
    title,
    author_ID,
    genre_ID,
    price
  ],
  LineItem           : [
    {
      Value: ID,
      Label: 'ID'
    },
    {
      Value: title,
      Label: 'Título'
    },
    {
      Value: author.name,
      Label: 'Autor'
    },
    {
      Value: stock,
      Label: 'Stock'
    },
    {
      Value: price,
      Label: 'Precio'
    },
    {
      Value: currency_code,
      Label: 'Moneda'
    }
  ],
  Facets             : [{
    $Type : 'UI.ReferenceFacet',
    Label : 'Detalles',
    Target: '@UI.FieldGroup#Details'
  }],
  FieldGroup #Details: {Data: [
    {
      Value: ID,
      Label: 'ID'
    },
    {
      Value: title,
      Label: 'Título'
    },
    {
      Value: descr,
      Label: 'Descripción'
    },
    {
      Value: author_ID,
      Label: 'Autor'
    },
    {
      Value: genre_ID,
      Label: 'Género'
    },
    {
      Value: stock,
      Label: 'Stock'
    },
    {
      Value: price,
      Label: 'Precio'
    },
    {
      Value: currency_code,
      Label: 'Moneda'
    }
  ]}
});

// Anotaciones para Autores
annotate AdminService.Authors with @(UI: {
  HeaderInfo     : {
    TypeName      : 'Autor',
    TypeNamePlural: 'Autores',
    Title         : {Value: name}
  },
  SelectionFields: [name],
  LineItem       : [
    {
      Value: ID,
      Label: 'ID'
    },
    {
      Value: name,
      Label: 'Nombre'
    }
  ]
});
