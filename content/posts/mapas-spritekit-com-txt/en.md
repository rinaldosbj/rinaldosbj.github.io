![A text file with x letters on the left and, on the right, the platform level generated from it](/images/posts/mapas-spritekit-com-txt/capa.jpg)

This is a guided tutorial: I'll explain what a tile map is, what you'd use one for, and why use it in SpriteKit. Feel free to skip to the last section if you only want to see the implementation in code. Hope you enjoy it!

## What is a tile map?

A tile map is a technique used in digital games to build levels or environments. It's made of small images, called *tiles*, that represent objects, terrain, textures and other elements. These tiles are laid out on a grid, forming a complete map.

Tiles are pre-built pieces that can be reused to quickly create complex environments. Some of the most common pieces are dirt blocks, walls, doors and other elements that make up a scene. The technique is very popular in games such as Super Mario Bros., The Legend of Zelda: A Link to the Past and Civilization, because it makes it quick and easy to build detailed scenes. It also doesn't need much processing power, since the images are small and easy to load.

One of the main benefits of tile maps is that they're easy to reuse, which makes the game simpler to maintain and update. They also let you create detailed environments with a wide variety of elements and objects.

![On the left, five pixel art tiles (grass, dirt, stone, plank and water); on the right, a platform level built only from them on a grid](/images/posts/mapas-spritekit-com-txt/tile-set-e-mapa.png)

## What would you use a tile map for?

Tile maps are often used in platformers, where the environment plays a big role in the gameplay. In a game like Super Mario Bros., the scene includes platforms, obstacles and enemies, all built from tiles. With a tile map, you can create varied, intricate levels that are challenging and fun to explore.

They show up in other genres too, such as RPGs, strategy and simulation games. In RPGs, they're used for detailed places like towns, cities, dungeons and forests. In strategy games, for varied terrain with mountains, rivers and valleys. In simulation games, for realistic environments such as cities or farms.

A tile map can greatly improve how a game looks and plays. You can quickly build intricate, immersive environments, and the game stays easy to update and maintain, since you can swap tiles or adjust the scene whenever you need.

In short, a tile map is mainly used to build levels and environments in digital games. Its versatility makes it a popular choice across many genres, from platformers to RPGs, strategy and simulation.

## Why use it in SpriteKit?

One of the main advantages of tile maps in SpriteKit is building complex environments quickly and efficiently. Since SpriteKit games are usually 2D, tile maps are ideal for the levels the player moves through. You piece together pre-built images to form the scene instead of creating each piece from scratch, which frees up time for other parts of the game. Tile maps can also improve performance: by reusing the same images, the engine renders the environment more efficiently, without loading a separate image for every element. The result is faster loading and smoother gameplay.

Another advantage is easy updates and maintenance. If you need to change the scene, like adding elements or adjusting the layout, you just edit the tile map instead of touching many images or pieces of code. That simplifies development and lowers the risk of introducing bugs.

Overall, tile maps in SpriteKit make complex environments simpler to build, improve performance and make maintenance easier. If you're making a 2D game in SpriteKit, they're well worth considering.

![A level with a blue maze, stars and holes, generated from the text file beside it](/images/posts/mapas-spritekit-com-txt/mapa-hacking-with-swift.jpg)

*A map I made following a [Hacking with Swift tutorial](https://www.youtube.com/watch?v=MLMIdhpnd_Y).*

## Implementation

Last but not least, let's implement an algorithm that reads the .txt file and builds the map in SpriteKit.

### 1. Create the .txt file

<video src="/images/posts/mapas-spritekit-com-txt/criar-txt.mp4" poster="/images/posts/mapas-spritekit-com-txt/criar-txt.jpg" autoplay muted loop playsinline aria-label="Creating a file in Xcode and changing its extension to .txt"></video>

Create a file in Xcode and change its extension to .txt.

### 2. Reference and read the file in the GameScene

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

This way you can tell exactly what's being read from the text, letter by letter.

You can probably see where this is going: now we only need to set the size and position of each sprite, and decide which node to place for each letter we read.

### 3. How do you get the right size and position?

Finding the right node size is easy. First consider the size of the scene, then how many letters (or nodes) you want in each row and each column.

With those values, it's just some simple math.

The node size:

- Node height = scene height / number of rows
- Node width = scene width / number of columns

The node position:

- X = (node width × current column) + node width / 2
- Y = (node height × current row) + node height / 2

Say that in our example the scene is 1280 tall and 1920 wide, and the level has 8 rows and 12 columns. Each node will then be 160 tall (1280 / 8) and 160 wide (1920 / 12). Let's write it in code!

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

### 4. Adding the nodes

To add the nodes, you need to understand how the build works: it starts at the bottom left and goes up, reading letter by letter (including empty spaces). Be careful, because nodes created later are drawn in front of the ones created before.

Say we want a platformer with a scene 640 tall and 960 wide, and a level with 4 rows and 6 columns. We want blocks on the ground and a platform in the middle of the scene.

Our Level.txt is:

![A text file with four lines: the top two empty, the third with xx in the middle and the last with xxxxxx](/images/posts/mapas-spritekit-com-txt/level-txt.png)

And the code:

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

The map looks like this:

<video src="/images/posts/mapas-spritekit-com-txt/mapa-gerado.mp4" poster="/images/posts/mapas-spritekit-com-txt/mapa-gerado.jpg" autoplay muted loop playsinline aria-label="Blocks appearing in the scene as the text file is read"></video>

Note how flexible this way of generating maps is, and how much potential it has: you can expand it in many ways, with new uses, new nodes and bigger maps. You can do whatever your imagination allows, the sky is the limit!

## Final thoughts

As soon as I watched the [Hacking with Swift video](https://www.youtube.com/watch?v=MLMIdhpnd_Y), I was amazed by the possibilities of this technique, so much that I built an entire game around this way of creating maps. It's really worth trying.

Happy studying!
