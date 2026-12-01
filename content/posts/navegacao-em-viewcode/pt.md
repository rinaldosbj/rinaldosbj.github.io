Este é um tutorial passo a passo feito para o UIKit com Swift 5. Espero que goste ;)

<video src="/images/posts/navegacao-em-viewcode/resultado.mp4" poster="/images/posts/navegacao-em-viewcode/resultado.jpg" autoplay muted loop playsinline aria-label="No simulador, o botão e as células da lista abrem uma tela verde"></video>

## 1. Configure o projeto no Xcode

Com o Xcode aberto, crie um novo projeto.

![Janela de novo projeto do Xcode com o modelo App selecionado](/images/posts/navegacao-em-viewcode/criar-projeto.jpg)

*Vai ser um app.*

Escolha o nome que quiser e onde o projeto vai ficar salvo.

![Configurações do target com o campo Main Interface](/images/posts/navegacao-em-viewcode/main-interface.jpg)

*Remova a referência a Main no campo Main Interface e deixe-o vazio.*

![Menu de contexto do Xcode com a opção Delete sobre o arquivo Main.storyboard](/images/posts/navegacao-em-viewcode/apagar-main.jpg)

*Apague o arquivo Main.storyboard e escolha Move to Trash 🗑*

![Info.plist com a referência ao storyboard Main destacada](/images/posts/navegacao-em-viewcode/info-plist.jpg)

*Por fim, remova a referência a Main no Info.plist.*

## 2. Configure o SceneDelegate

Na função `scene`, configure a janela que o app vai mostrar para partir de um `navigationController` que contém a nossa `ViewController`, assim:

![Função scene do SceneDelegate no Xcode](/images/posts/navegacao-em-viewcode/scene-delegate.jpg)

*Esta é a função scene.*

```swift
guard let windowScene = (scene as? UIWindowScene) else { return }
let window = UIWindow(windowScene: windowScene)

let navigationController = UINavigationController()
navigationController.viewControllers = [ViewController()]

window.rootViewController = navigationController

self.window = window
window.makeKeyAndVisible()
```

![SceneDelegate com o código acima](/images/posts/navegacao-em-viewcode/scene-delegate-codigo.jpg)

*Deve ficar parecido com isto.*

Para testar se deu certo, vá até a sua `ViewController` e mude o `backgroundColor` para outra cor. Deve ficar assim:

![Simulador com a tela inteira vermelha ao lado do código da ViewController](/images/posts/navegacao-em-viewcode/teste-cor.jpg)

*(Estou testando no iPod touch de 7ª geração.)*

## 3. Navegando com um botão

Primeiro, crie o botão na `ViewController`:

```swift
let button: UIButton = {
    let button = UIButton()
    return button
}()
```

Agora, defina algumas propriedades do botão:

```swift
let button: UIButton = {
    let button = UIButton()
    button.setTitle("Show 2nd View", for: .normal)
    button.backgroundColor = .blue
    button.frame = CGRect(x: 50, y: 50, width: 200, height: 30)
    button.layer.cornerRadius = 15
    return button
}()
```

Adicione o botão à view da `ViewController` com:

```swift
view.addSubview(button)
```

Deve estar assim:

![Simulador com um botão azul Show 2nd View no topo da tela](/images/posts/navegacao-em-viewcode/botao.jpg)

Agora, vamos criar a outra tela, que vai aparecer quando tocarmos no botão:

```swift
class SecondViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .green
    }
}
```

Crie uma instância dela na primeira `ViewController`:

```swift
let secondViewController = SecondViewController()
```

Em seguida, adicione a função do botão na `ViewController` principal. Se o botão estivesse numa view separada, precisaríamos de um **delegate**; como estamos usando a view padrão da `ViewController`, dá para fazer direto nela:

```swift
@objc func tappedButton() {
    navigationController?.pushViewController(secondViewController, animated: true)
}
```

Por fim, adicione essa função ao *target* do botão, para que ela seja chamada sempre que o botão for tocado. Volte às propriedades do botão e adicione:

```swift
button.addTarget(self, action: #selector(tappedButton), for: .touchUpInside)
```

![ViewController com o botão, o target e a SecondViewController](/images/posts/navegacao-em-viewcode/botao-codigo.jpg)

*O seu código deve ficar parecido com isto.*

![Dois simuladores: a tela com o botão e, depois do toque, a tela verde](/images/posts/navegacao-em-viewcode/botao-navegando.jpg)

*Pronto 🎉*

## 4. Navegando com uma célula da tableView

Primeiro, crie a `tableView` e defina algumas propriedades:

```swift
let tableView: UITableView = {
    let tableView = UITableView()
    tableView.frame = CGRect(x: 50, y: 90, width: 200, height: 400)
    tableView.backgroundColor = .systemPink
    tableView.rowHeight = 50
    return tableView
}()
```

Crie uma extensão para o `UITableViewDelegate` e o `UITableViewDataSource`:

```swift
extension ViewController: UITableViewDelegate, UITableViewDataSource {
}
```

![Erro do Xcode dizendo que a ViewController não está de acordo com o protocolo, com o botão Fix](/images/posts/navegacao-em-viewcode/protocolos-fix.jpg)

*Clique em Fix para gerar os métodos dos protocolos.*

![Extensão com os dois métodos obrigatórios gerados pelo Xcode](/images/posts/navegacao-em-viewcode/protocolos-stubs.jpg)

Defina o número de linhas como 8:

```swift
func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
    return 8
}
```

E defina a célula que vai aparecer. Neste tutorial, usamos esta:

```swift
func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
    let cell = tableView.dequeueReusableCell(withIdentifier: "MyCell", for: indexPath as IndexPath)
    cell.backgroundColor = .purple
    cell.textLabel?.text = "\(indexPath.row + 1)˚ TableViewCell"
    return cell
}
```

Agora, chame tudo no `viewDidLoad` para ver o que acontece:

```swift
tableView.register(UITableViewCell.self, forCellReuseIdentifier: "MyCell")
tableView.delegate = self
tableView.dataSource = self
view.addSubview(tableView)
```

![ViewController completa com a tableView e a extensão](/images/posts/navegacao-em-viewcode/tableview-codigo.jpg)

*O seu código deve ficar parecido com isto.*

![Simulador com o botão azul e uma lista roxa de oito células](/images/posts/navegacao-em-viewcode/tableview-simulador.jpg)

*E o simulador, assim.*

Por fim, implemente na extensão a função chamada `didSelectRowAt`:

![Autocompletar do Xcode mostrando tableView didSelectRowAt](/images/posts/navegacao-em-viewcode/did-select-row.jpg)

E adicione estas duas linhas:

```swift
func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
    navigationController?.pushViewController(secondViewController, animated: true)
    tableView.deselectRow(at: indexPath, animated: false)
}
```

<video src="/images/posts/navegacao-em-viewcode/resultado.mp4" poster="/images/posts/navegacao-em-viewcode/resultado.jpg" autoplay muted loop playsinline aria-label="Tocando numa célula da lista e abrindo a tela verde"></video>

Funcionou! 🎉❤️

## Links úteis

- [Entenda o "protocol delegate" em 10 minutos, de Thales Fraga](https://www.youtube.com/watch?v=SzSTLZTL0_A)
- [Create UITableView programmatically in Swift (Stack Overflow)](https://stackoverflow.com/questions/40220905/create-uitableview-programmatically-in-swift)
- [Make a UIButton programmatically in Swift (Stack Overflow)](https://stackoverflow.com/questions/24102191/make-a-uibutton-programmatically-in-swift)
- [UIButton Configuration Tutorial: Getting Started (Kodeco)](https://www.kodeco.com/27854768-uibutton-configuration-tutorial-getting-started)
