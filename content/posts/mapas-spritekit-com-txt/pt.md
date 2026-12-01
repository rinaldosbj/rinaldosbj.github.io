![Arquivo de texto com letras x à esquerda e, à direita, a fase de plataforma gerada a partir dele](/images/posts/mapas-spritekit-com-txt/capa.jpg)

Este é um tutorial guiado: vou explicar o que é um tile map, para que ele serve e por que usar no SpriteKit. Se quiser ver só a implementação em código, pode pular direto para o último tópico. Espero que goste!

## O que é um tile map?

Tile map é uma técnica usada em jogos digitais para criar fases ou ambientes. Ele é formado por pequenas imagens, chamadas *tiles*, que representam objetos, terreno, texturas e outros elementos. Esses tiles são organizados numa grade, formando um mapa completo.

Os tiles são peças prontas que podem ser reutilizadas para criar ambientes complexos rapidamente. Algumas das peças mais comuns são blocos de terra, paredes, portas e outros elementos que compõem um cenário. A técnica é muito popular em jogos como Super Mario Bros., The Legend of Zelda: A Link to the Past e Civilization, porque permite criar cenários detalhados de forma rápida e fácil. Além disso, ela não exige muito processamento, já que as imagens são pequenas e fáceis de carregar.

Um dos principais benefícios dos tile maps é que eles são fáceis de reutilizar, o que simplifica a manutenção e a atualização do jogo. E eles permitem criar ambientes detalhados, com uma grande variedade de elementos e objetos.

![À esquerda, cinco tiles em pixel art (grama, terra, pedra, tábua e água); à direita, uma fase de plataforma montada só com eles numa grade](/images/posts/mapas-spritekit-com-txt/tile-set-e-mapa.png)

## Para que usar um tile map?

Tile maps são muito usados em jogos de plataforma, em que o ambiente tem papel importante na jogabilidade. Num jogo como Super Mario Bros., o cenário inclui plataformas, obstáculos e inimigos, todos construídos com tiles. Com um tile map, você cria fases variadas e elaboradas, desafiadoras e divertidas de explorar.

Eles também aparecem em outros gêneros, como RPGs, estratégia e simulação. Em RPGs, servem para criar ambientes detalhados, como vilas, cidades, masmorras e florestas. Em jogos de estratégia, para terrenos variados, com montanhas, rios e vales. Em simuladores, para ambientes realistas, como cidades ou fazendas.

Usar um tile map pode melhorar muito o visual e a jogabilidade de um jogo. Você monta rapidamente ambientes elaborados e imersivos, e fica fácil atualizar e manter o jogo, já que dá para trocar tiles ou ajustar o cenário sempre que precisar.

Resumindo: o tile map serve principalmente para criar fases e ambientes em jogos digitais. A versatilidade dele faz com que seja uma escolha popular em vários gêneros, de plataforma a RPG, estratégia e simulação.

## Por que usar no SpriteKit?

Uma das principais vantagens de usar tile maps no SpriteKit é criar ambientes complexos de forma rápida e eficiente. Como os jogos em SpriteKit costumam ser 2D, tile maps são ideais para montar as fases por onde o jogador vai passar. Você junta imagens prontas para formar o cenário, sem precisar criar cada peça do zero, e isso economiza tempo para cuidar de outras partes do jogo. Os tile maps também podem melhorar o desempenho: reaproveitando as mesmas imagens, a engine renderiza o ambiente com mais eficiência, sem carregar uma imagem diferente para cada elemento. O resultado é um carregamento mais rápido e uma jogabilidade mais fluida.

Outra vantagem é a facilidade de atualização e manutenção. Se você precisa mudar o cenário, como adicionar elementos ou ajustar o layout, basta alterar o tile map, em vez de mexer em várias imagens ou em trechos de código. Isso simplifica o desenvolvimento e reduz o risco de introduzir bugs.

No geral, tile maps no SpriteKit simplificam a criação de ambientes complexos, melhoram o desempenho e facilitam a manutenção. Se você está fazendo um jogo 2D em SpriteKit, vale muito a pena considerar.

![Fase com labirinto azul, estrelas e buracos, gerada a partir de um arquivo de texto ao lado](/images/posts/mapas-spritekit-com-txt/mapa-hacking-with-swift.jpg)

*Mapa que fiz seguindo um [tutorial do Hacking with Swift](https://www.youtube.com/watch?v=MLMIdhpnd_Y).*

## Implementação

Por último, mas não menos importante, vamos implementar um algoritmo que lê o arquivo .txt e cria o mapa no SpriteKit.

### 1. Crie o arquivo .txt

<video src="/images/posts/mapas-spritekit-com-txt/criar-txt.mp4" poster="/images/posts/mapas-spritekit-com-txt/criar-txt.jpg" autoplay muted loop playsinline aria-label="Criando um arquivo no Xcode e mudando a extensão para .txt"></video>

Crie um arquivo no Xcode e mude a extensão para .txt.

### 2. Referencie e leia o arquivo na GameScene

```swift
if let levelPath = Bundle.main.path(forResource: "Level", ofType: "txt") {
    if let levelString = try? String(contentsOfFile: levelPath) {
        let lines = levelString.components(separatedBy: "\n")
        for (row, line) in lines.reversed().enumerated() {
            for (column, letter) in line.enumerated() {

            }
        }
    }
}
```

Assim, você consegue identificar exatamente o que está sendo lido no texto, letra por letra.

Dá para ver aonde isso vai chegar: agora só precisamos definir o tamanho e a posição de cada sprite, e qual node colocar para cada letra lida.

### 3. Como saber o tamanho e a posição certos?

Descobrir o tamanho certo do node é bem fácil. Considere primeiro o tamanho da cena e, depois, quantas letras (ou nodes) você quer mostrar em cada linha e em cada coluna.

Com esses valores, é só fazer umas contas simples.

O tamanho do node:

- Altura do node = altura da cena / quantidade de linhas
- Largura do node = largura da cena / quantidade de colunas

A posição do node:

- X = (largura do node × coluna atual) + largura do node / 2
- Y = (altura do node × linha atual) + altura do node / 2

Digamos que, no nosso exemplo, a cena tenha altura 1280 e largura 1920, e a fase tenha 8 linhas e 12 colunas. Então cada node vai ter altura 160 (1280 / 8) e largura 160 (1920 / 12). Vamos para o código!

```swift
let sceneSize = CGSize(width: 1920, height: 1280)
let numberOfRows = 8.0
let numberOfColumns = 12.0
let nodeHeight = sceneSize.height / numberOfRows
let nodeWidth = sceneSize.width / numberOfColumns

if let levelPath = Bundle.main.path(forResource: "Level", ofType: "txt") {
    if let levelString = try? String(contentsOfFile: levelPath) {
        let lines = levelString.components(separatedBy: "\n")
        for (row, line) in lines.reversed().enumerated() {
            for (column, letter) in line.enumerated() {

                let position = CGPoint(
                    x: (nodeWidth * Double(column)) + nodeWidth / 2,
                    y: (nodeHeight * Double(row)) + nodeHeight / 2
                )

            }
        }
    }
}
```

### 4. Adicionando os nodes

Para adicionar os nodes, é preciso entender como a construção acontece: ela começa de baixo para cima, da esquerda para a direita, lendo letra por letra (inclusive os espaços vazios). Cuidado, porque os nodes criados depois ficam na frente dos que foram criados antes.

Digamos que queremos um jogo de plataforma, com uma cena de altura 640 e largura 960, e uma fase de 4 linhas e 6 colunas. Queremos blocos no chão e uma plataforma no meio da cena.

O nosso Level.txt é:

![Arquivo de texto com quatro linhas: as duas de cima vazias, a terceira com xx no meio e a última com xxxxxx](/images/posts/mapas-spritekit-com-txt/level-txt.png)

E o código:

```swift
let sceneSize = CGSize(width: 960, height: 640)
let numberOfRows = 4.0
let numberOfColumns = 6.0
let nodeHeight = sceneSize.height / numberOfRows
let nodeWidth = sceneSize.width / numberOfColumns

if let levelPath = Bundle.main.path(forResource: "Level", ofType: "txt") {
    if let levelString = try? String(contentsOfFile: levelPath) {
        let lines = levelString.components(separatedBy: "\n")
        for (row, line) in lines.reversed().enumerated() {
            for (column, letter) in line.enumerated() {

                let position = CGPoint(
                    x: (nodeWidth * Double(column)) + nodeWidth / 2,
                    y: (nodeHeight * Double(row)) + nodeHeight / 2
                )

                if letter == "x" {
                    let node = SKSpriteNode(imageNamed: "block")
                    node.size = CGSize(width: nodeWidth, height: nodeHeight)
                    node.position = position
                    addChild(node)
                }
            }
        }
    }
}
```

O mapa fica assim:

<video src="/images/posts/mapas-spritekit-com-txt/mapa-gerado.mp4" poster="/images/posts/mapas-spritekit-com-txt/mapa-gerado.jpg" autoplay muted loop playsinline aria-label="Blocos aparecendo na cena conforme o arquivo de texto é lido"></video>

Repare que essa forma de gerar mapas é muito flexível e tem um potencial enorme: dá para expandir de várias formas, criando novos usos, novos nodes, mapas maiores. Você faz o que a sua imaginação permitir, o céu é o limite!

## Considerações finais

Assim que assisti ao [vídeo do Hacking with Swift](https://www.youtube.com/watch?v=MLMIdhpnd_Y), fiquei impressionado com as possibilidades dessa técnica, tanto que criei um jogo inteiro em volta dessa forma de montar mapas. Vale muito a pena experimentar.

Bons estudos!
