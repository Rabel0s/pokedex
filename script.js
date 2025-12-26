const pokedexEl = document.getElementById("pokedex");

const api_url = "https://pokeapi.co/api/v2/pokemon?limit=151";

let resp;
let dados;

async function buscarPokemon() {
    resp = await fetch(api_url);
    dados = await resp.json();
    console.log(dados);


    for (let pokemon of dados.results) {
    const res = await fetch(pokemon.url);
    const detalhes = await res.json();

    pokedexEl.innerHTML += `
      <div class="card hover" onclick="mostrarDetalhes('${detalhes.name}')">
        <img src="${detalhes.sprites.front_default}">
        <h2>${detalhes.name}</h2>
      </div>
    `;
}
}
buscarPokemon();

async function buscarPKMpeloNome(nome) {
    try {
        pokedexEl.innerHTML = "<p>Carregando...</p>";

        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}?`);

        if(!res.ok) throw new Error("Pokémon não encontrado")

        fetch(res.url)
        .then(res => res.json())
        .then(detalhes => {
        pokedexEl.innerHTML = 
        `<div class="card"" onclick="mostrarDetalhes('${detalhes.name}')">
            <img src="${detalhes.sprites.front_default}">
            <h2>${detalhes.name}</h2>
        </div>`
        });
        console.log(res);
    }
    catch (erro) {
        pokedexEl.innerHTML = "<p>Pokemon não encontrado</p>";
    }
}

let inputEl = document.getElementById("busca");

inputEl.addEventListener("change", async () => {
    const nome = inputEl.value.toLocaleLowerCase();
    if(!nome) {
        pokedexEl.innerHTML = "";
        await buscarPokemon();
    }
    else{
        buscarPKMpeloNome(nome);
    }
})

async function mostrarDetalhes(nome) {
    try {
        pokedexEl.innerHTML = "<p>Carregando...</p>";

        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}/`);
        const geral = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${nome}`);

        if(!res.ok || !geral.ok) throw new Error("Informações não encontradas")

        const detalhes = await res.json();
        const jgeral = await geral.json();

        pokedexEl.innerHTML = 
        `<div class="card">
            <img src="${detalhes.sprites.front_default}">
            <h2>${detalhes.name}</h2>

            <div id="inf">

                <div id="informacoes">
                    <ul id="points"></ul>

                    <div id="outros">
                        <div id="divAltura">
                            <h4 id="H4altura">Altura</h4>
                            <p id="altura">
                        </div>

                        <div id="divPeso">
                            <h4 id="H4peso">Peso</h4>
                            <p id="peso">
                        </div>

                        <div id="divEggGroup">
                            <h4 id="H4group">Egg gruop</h4>
                            <ul id="eggGroup"></ul>
                        </div>

                    </div>
                </div>

                <div id="textoGeral">
                    <p id="geral"></p>
                </div>

                <h3 id="tevl">Evoluções</h3>
                <div id="levl">
                </div>

                <div id="divHab">
                    <h3>Habilidades</h3>
                    <ul id="lhab"></ul>
                </div>

                <div id="type">
                    <h3>Tipos</h3>
                    <ul id="ltype"></ul>
                </div>

                <div id="divMoves"> 
                    <p id="botao" onclick="toggleAbilits()">Mostrar moves</p>
                    <div id="hab" class="escondido"> 
                        <ul id="lista"></ul>
                    </div>
                </div>

            </div>
        </div>`
        
        //egg group 
        const legg = document.getElementById("eggGroup");
        jgeral.egg_groups.forEach(group => {
            const li = document.createElement("li");
            li.textContent = group.name;
            legg.appendChild(li);
        })

        //altura e peso
        const alt = document.getElementById("altura");
        const peso = document.getElementById("peso")
        let a = (parseInt(detalhes.height)) / 10
        let p = (parseInt(detalhes.weight)) / 10
        alt.innerText = a + " m";
        peso.innerText = p + " kg";

        //status
        const sts = document.getElementById("points");
        detalhes.stats.forEach(stats => {
            const li = document.createElement("li");
            li.textContent = `${stats.stat.name}: ${stats.base_stat}`
            li.style.backgroundColor = "grey"
            li.style.borderRadius = "5px"
            li.style.border = "0.5px solid aliceblue"
            sts.appendChild(li);
        })

        //linha evolutiva
        const evl = document.getElementById("levl");
        const listaEvl = await buscarLinha(jgeral);
        for (let ev of listaEvl) {
            let evolution =  await fetch(`https://pokeapi.co/api/v2/pokemon/${ev}/`);
            evolution = await evolution.json();
            evl.innerHTML += `<img class="evlele" onclick="mostrarDetalhes('${ev}')" src="${evolution.sprites.front_default}">`
        }
        

        //tipos
        const tipos = document.getElementById("ltype");
        detalhes.types.forEach(tipo => {
            const cor = coresPorTipo[tipo.type.name];
            const li = document.createElement("li");
            li.textContent = tipo.type.name;
            li.style.backgroundColor = cor;
            li.id = "litype"
            tipos.appendChild(li);
        })

        //texto geral
        const infs = document.getElementById("geral");
        const textoPt = jgeral.flavor_text_entries.find(
            lingua => lingua.language.name === "pt-br"
        );
        if(textoPt !== undefined) infs = textoPt.flavor_text;
        else {
            const textoEn = jgeral.flavor_text_entries.find(
                lingua => lingua.language.name == "en"
            )
            infs.textContent = textoEn.flavor_text;
        }

        const listaHabEl = document.getElementById("lhab");
        detalhes.abilities.forEach(abilities => {
            const li = document.createElement("li");
            li.textContent = abilities.ability.name;
            listaHabEl.appendChild(li);
        })

        const listaEl = document.getElementById("lista");
        detalhes.moves.forEach(move => {
            const li = document.createElement("li");
            li.textContent = move.move.name
            listaEl.appendChild(li);
        })

        console.log(res);
    }
    catch (erro) {
        pokedexEl.innerHTML = "<p>Informações não encontradas</p>";
    }
}

function toggleAbilits() {
    const moves = document.getElementById("hab");
    moves.classList.toggle("escondido");
}

async function buscarLinha(geral) {
    try {
        const url = geral.evolution_chain.url;
        let linha = await fetch(url);

        linha = await linha.json();
        
        let evl = [];
        function pegar(chain) {
            evl.push(chain.species.name);
            chain.evolves_to.forEach(evo => {pegar(evo);})
        }
        pegar(linha.chain);

        return evl;
    }
    catch (error) {
        console.log(error);
    }
}


const coresPorTipo = {
  grass: "#78C850",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dark: "#705848",
  dragon: "#7038F8",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
  normal: "#A8A878"
};