const biblioteca = { 
    livros: [ 
        { titulo: "livro A", autor: "autor 1", anopublicado: 2008 }, 
        { titulo: "livro B", autor: "autor 2", anopublicado: 2014 }, 
        { titulo: "livro C", autor: "autor 3", anopublicado: 2022 }

    ]
    
}; 


function imprimirTitulosRecentes(biblioteca) { 
    for (const livro of biblioteca.livros) { 
        if (livro.anopublicado > 2010) { 
            console.log (livro.titulo); 


        }
    }
}    



imprimirTitulosRecentes(biblioteca); 