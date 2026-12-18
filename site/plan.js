// Sample content. Change the seven menus below to customize the planner.
const sampleRecipes=[
 ['Apple oats','Stir oats into warm milk and top with chopped apple.'],
 ['Yogurt bowl','Spoon yogurt into a bowl and top with oats and fruit.'],
 ['Cheese toast','Top bread with cheese and toast until melted.'],
 ['Chickpea wrap','Mash cooked chickpeas with yogurt, add tomato and roll into a wrap.'],
 ['Rice bowl','Serve cooked rice with lentils and diced tomatoes.'],
 ['Tomato pasta','Toss cooked pasta with simmered tomatoes and grated cheese.'],
 ['Lentil soup','Simmer lentils in stock until tender. Serve with toast.']
]
const menus=[[0,3,5],[1,4,6],[2,5,3],[0,6,4],[1,3,5],[2,4,6],[0,5,3]]
const guide=menus.map(menu=>menu.map(i=>sampleRecipes[i]))
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((day,i)=>{
 const [breakfast,lunch,dinner]=guide[i].map(r=>r[0])
 return [day,'Sample',breakfast,lunch,'Apple','Peanuts',dinner,null,null]
})
