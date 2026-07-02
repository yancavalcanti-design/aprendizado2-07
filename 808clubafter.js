const carro = { 
    
    modelo: "F50",
    velocidade: 0,

    acelerar: function() { 

        this.velocidade = this.velocidade + 10 


    },

} 

carro.acelerar()
console.log(carro.velocidade) 

