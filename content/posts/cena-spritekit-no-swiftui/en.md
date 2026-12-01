In this article I'll show you how to place a SpriteKit scene inside a SwiftUI view, in a very simple way!

![SpriteKit icon with an arrow pointing to an iPhone](/images/posts/cena-spritekit-no-swiftui/capa.jpg)

## Adding a scene to the project

### 1. Create the GameScene file

<video src="/images/posts/cena-spritekit-no-swiftui/criar-gamescene.mp4" poster="/images/posts/cena-spritekit-no-swiftui/criar-gamescene.jpg" autoplay muted loop playsinline aria-label="Creating the GameScene file in Xcode"></video>

### 2. Implement the scene

For this example, our GameScene will have a static red square, just for teaching purposes.

```swift
class GameScene: SKScene {
    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // create the node and set its size

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // middle of the scene
        addChild(redSquare) // place the node in the scene
    }
}
```

### 3. Go to the ContentView (or whichever view you're working on)

In the view, create an instance of the scene so you can use it and show it:

```swift
var scene: SKScene {
    let scene = GameScene()
    scene.size = CGSize(width: 1000, height: 1000)
    scene.scaleMode = .aspectFill // or .aspectFit
    return scene
}
```

Note that you have to give the scene a size. If you want it to be flexible, a tip is to use a `GeometryReader` or `UIScreen.main.bounds.width` and `.height`.

### 4. Add a SpriteView to your ContentView

Like this:

```swift
struct ContentView: View {
    var body: some View {
        SpriteView(scene: scene)
    }
}
```

If everything went right, your preview should look like this:

![Xcode preview with a red square in the middle of the iPhone screen](/images/posts/cena-spritekit-no-swiftui/preview-quadrado.jpg)

Here's all the code in the ContentView file:

```swift
import SwiftUI
import SpriteKit

struct ContentView: View {
    var scene: SKScene {
        let scene = GameScene()
        scene.size = CGSize(width: 4000, height: 3000)
        scene.scaleMode = .aspectFill // or .aspectFit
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

And in the GameScene file:

```swift
import SpriteKit

class GameScene: SKScene {
    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // create the node and set its size

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // middle of the scene
        addChild(redSquare) // place the node in the scene
    }
}
```

## Bonus: using isActive to trigger navigation from the GameScene

Here's an extra lesson I'd like to share. In this example, the red square in the GameScene becomes tappable, and tapping it navigates to another view. This is very useful when you want navigation inside your game.

### 1. Create the ContentView2 file as a SwiftUI View

<video src="/images/posts/cena-spritekit-no-swiftui/criar-contentview2.mp4" poster="/images/posts/cena-spritekit-no-swiftui/criar-contentview2.jpg" autoplay muted loop playsinline aria-label="Creating the ContentView2 file in Xcode"></video>

(I also changed the text so the screen is easy to recognize later.)

### 2. Make the red square tappable

To turn it into a tappable node, we'll first write a function that detects whether the user is touching the scene, and which node they touched.

To know when and where the user touched, we'll use a native SpriteKit function called `touchesBegan`:

```swift
override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
    for touch: UITouch in touches {
        let location = touch.location(in: self)
    }
}
```

Now update the `setup` function to give `redSquare` a name, so we know which node was touched:

```swift
func setup() {
    redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // middle of the scene
    redSquare.name = "redSquare"
    addChild(redSquare) // place the node in the scene
}
```

Now we just use the name inside `touchesBegan`:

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

### 3. Adapt your GameScene to receive a Binding<Bool> and the size

```swift
import SpriteKit
import SwiftUI

class GameScene: SKScene {

    @Binding var didClick: Bool

    public init(didClick: Binding<Bool>, size: CGSize) {
        // gets the values from the view
        _didClick = didClick
        super.init(size: size)
    }

    public required init?(coder aDecoder: NSCoder) {
        fatalError()
    }

    var redSquare = SKSpriteNode(color: .red, size: CGSize(width: 200, height: 200)) // create the node and set its size

    override func didMove(to view: SKView) {
        setup()
    }

    func setup() {
        redSquare.position = CGPoint(x: self.frame.midX, y: self.frame.midY) // middle of the scene
        redSquare.name = "redSquare"
        addChild(redSquare) // place the node in the scene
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

It may look complex at first, but the idea is simple: we need an `init` so the view can pass values to the GameScene, in this case the size and the boolean. If you're not sure why we use `@Binding`, or about property wrappers in general, [this article explains it well](https://www.hackingwithswift.com/quick-start/swiftui/all-swiftui-property-wrappers-explained-and-compared).

### 4. Add a NavigationLink to the view and a @State didClick

To navigate between views, you need a `NavigationLink` that pushes the other view when it's triggered. The trick is to have an invisible `NavigationLink` and a boolean that triggers it when it becomes `true`. For that, we use `isActive`.

Since we changed how the GameScene is created, let's update that too:

```swift
import SwiftUI
import SpriteKit

struct ContentView: View {

    @State var didClick = false

    var scene: SKScene {
        let size = CGSize(width: 4000, height: 3000)
        let scene = GameScene(didClick: $didClick, size: size)
        scene.scaleMode = .aspectFill // or .aspectFit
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

<video src="/images/posts/cena-spritekit-no-swiftui/resultado.mp4" poster="/images/posts/cena-spritekit-no-swiftui/resultado.jpg" autoplay muted loop playsinline aria-label="Tapping the red square opens the second screen in the simulator"></video>

The end result 🤩🎉

> **Update note:** since iOS 16, `NavigationLink(destination:isActive:)` and `NavigationView` are deprecated. In new projects, the equivalent is a `NavigationStack` with `.navigationDestination(isPresented: $didClick) { ContentView2() }`. The idea of a `Binding` shared between the scene and the view stays the same.

## Final thoughts

I hope this walkthrough helps. Happy studying!
