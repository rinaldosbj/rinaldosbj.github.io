Neste artigo vou mostrar como colocar uma cena do SpriteKit dentro de uma view do SwiftUI, de um jeito bem simples!

![Ícone do SpriteKit com uma seta apontando para um iPhone](/images/posts/cena-spritekit-no-swiftui/capa.jpg)

## Adicionando uma cena ao projeto

### 1. Crie o arquivo GameScene

<video src="/images/posts/cena-spritekit-no-swiftui/criar-gamescene.mp4" poster="/images/posts/cena-spritekit-no-swiftui/criar-gamescene.jpg" autoplay muted loop playsinline aria-label="Criando o arquivo GameScene no Xcode"></video>

### 2. Implemente a cena

Neste exemplo, a nossa GameScene vai ter um quadrado vermelho parado, só para fins didáticos.

```swift
class GameScene: SKScene {
    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // cria o node e define o tamanho

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // meio da cena
        addChild(redSquare) // coloca o node na cena
    }
}
```

### 3. Vá até a ContentView (ou a view em que você está trabalhando)

Na view, crie uma instância da cena para poder usá-la e mostrá-la:

```swift
var scene: SKScene {
    let scene = GameScene()
    scene.size = CGSize(width: 1000, height: 1000)
    scene.scaleMode = .aspectFill // ou .aspectFit
    return scene
}
```

Repare que é preciso dar um tamanho para a cena. Se quiser que o tamanho seja flexível, uma dica é usar um `GeometryReader` ou `UIScreen.main.bounds.width` e `.height`.

### 4. Crie uma SpriteView na sua ContentView

Assim:

```swift
struct ContentView: View {
    var body: some View {
        SpriteView(scene: scene)
    }
}
```

Se tudo deu certo, o seu preview vai ficar assim:

![Preview do Xcode com um quadrado vermelho no centro da tela do iPhone](/images/posts/cena-spritekit-no-swiftui/preview-quadrado.jpg)

Este é todo o código da ContentView:

```swift
import SwiftUI
import SpriteKit

struct ContentView: View {
    var scene: SKScene {
        let scene = GameScene()
        scene.size = CGSize(width: 4000, height: 3000)
        scene.scaleMode = .aspectFill // ou .aspectFit
        return scene
    }

    var body: some View {
        SpriteView(scene: scene)
    }
}

struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        ContentView()
    }
}
```

E o da GameScene:

```swift
import SpriteKit

class GameScene: SKScene {
    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // cria o node e define o tamanho

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // meio da cena
        addChild(redSquare) // coloca o node na cena
    }
}
```

## Bônus: usando isActive para navegar a partir da GameScene

Aqui vai um aprendizado extra que eu queria compartilhar. Neste exemplo, o quadrado vermelho da GameScene vira um botão: ao tocar nele, o app navega para outra view. Isso é muito útil quando você quer navegação dentro do jogo.

### 1. Crie o arquivo ContentView2 como uma SwiftUI View

<video src="/images/posts/cena-spritekit-no-swiftui/criar-contentview2.mp4" poster="/images/posts/cena-spritekit-no-swiftui/criar-contentview2.jpg" autoplay muted loop playsinline aria-label="Criando o arquivo ContentView2 no Xcode"></video>

(Também mudei o texto, para identificar a tela depois.)

### 2. Faça o quadrado vermelho reagir ao toque

Para transformar o quadrado num node clicável, primeiro vamos criar uma função que identifica se a pessoa está tocando na cena e em qual node.

Para saber quando e onde a pessoa tocou, vamos usar uma função nativa do SpriteKit chamada `touchesBegan`:

```swift
override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
    for touch: UITouch in touches {
        let location = touch.location(in: self)
    }
}
```

Agora, atualize a função `setup` para dar um nome ao `redSquare`, assim dá para saber qual node foi tocado:

```swift
func setup() {
    redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // meio da cena
    redSquare.name = "redSquare"
    addChild(redSquare) // coloca o node na cena
}
```

Falta só usar o nome dentro do `touchesBegan`:

```swift
override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
    for touch: UITouch in touches {
        let location = touch.location(in: self)
        let touchedNode = atPoint(location)
        let nodeName = touchedNode.name

        if nodeName == "redSquare" {
            print("clicked the red square")
        }
    }
}
```

### 3. Adapte a GameScene para receber um Binding<Bool> e o tamanho

```swift
import SpriteKit
import SwiftUI

class GameScene: SKScene {

    @Binding var didClick: Bool

    public init(didClick: Binding<Bool>, size: CGSize) {
        // recebe os valores da view
        _didClick = didClick
        super.init(size: size)
    }

    public required init?(coder aDecoder: NSCoder) {
        fatalError()
    }

    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // cria o node e define o tamanho

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // meio da cena
        redSquare.name = "redSquare"
        addChild(redSquare) // coloca o node na cena
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        for touch: UITouch in touches {
            let location = touch.location(in: self)
            let touchedNode = atPoint(location)
            let nodeName = touchedNode.name

            if nodeName == "redSquare" {
                didClick = true
                print(didClick)
            }
        }
    }
}
```

Parece complexo à primeira vista, mas a ideia é simples: precisamos de um `init` para que a view possa passar valores para a GameScene, neste caso o tamanho e o booleano. Se tiver dúvida sobre por que usar `@Binding`, ou sobre property wrappers em geral, [este artigo explica bem](https://www.hackingwithswift.com/quick-start/swiftui/all-swiftui-property-wrappers-explained-and-compared).

### 4. Crie um NavigationLink na view e um @State didClick

Para navegar entre views, é preciso um `NavigationLink` que, quando acionado, empurra a outra view para a frente. O truque é ter um `NavigationLink` invisível e uma variável booleana que o aciona quando vira `true`. Para isso, usamos o `isActive`.

Como mudamos a forma de criar a GameScene, vamos atualizar isso também:

```swift
import SwiftUI
import SpriteKit

struct ContentView: View {

    @State var didClick = false

    var scene: SKScene {
        let size = CGSize(width: 4000, height: 3000)
        let scene = GameScene(didClick: $didClick, size: size)
        scene.scaleMode = .aspectFill // ou .aspectFit
        return scene
    }

    var body: some View {
        NavigationView {
            ZStack {
                NavigationLink("", destination: ContentView2(), isActive: $didClick)
                SpriteView(scene: scene)
            }
        }
    }
}

struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        ContentView()
    }
}
```

<video src="/images/posts/cena-spritekit-no-swiftui/resultado.mp4" poster="/images/posts/cena-spritekit-no-swiftui/resultado.jpg" autoplay muted loop playsinline aria-label="Toque no quadrado vermelho abrindo a segunda tela no simulador"></video>

O resultado final 🤩🎉

> **Nota de atualização:** a partir do iOS 16, o `NavigationLink(destination:isActive:)` e o `NavigationView` foram descontinuados. Em projetos novos, o equivalente é usar um `NavigationStack` com `.navigationDestination(isPresented: $didClick) { ContentView2() }`. A ideia do `Binding` entre a cena e a view continua a mesma.

## Considerações finais

Espero que este passo a passo ajude. Bons estudos!
