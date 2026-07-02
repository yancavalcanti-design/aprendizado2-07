const ranking =  [
   
    {nome: "yan", pontuacao: 300 },
    {nome: "murillo", pontuacao: 250 }, 
    {nome: "marcus", pontuacao: 200 }, 
    {nome: "kaminsk", pontuacao: 150 }, 

]; 

console.log(`Parabéns, ${ranking[0].nome}, por liderar o ranking!`) 

const novoaluno = {
    nome: "aura", 
    pontuacao: 1000

}; 

ranking.push(novoaluno); 

console.log(ranking); 