const express = require('express')
const app = express()
const {open} = require('sqlite')
app.use(express.json())
const sql3 = require('sqlite3')
const path = require('path')
const dbpath = path.join(__dirname, 'moviesData.db')
let connection = null
const connectingsql = async () => {
  try {
    connection = await open({
      filename: dbpath,
      driver: sql3.Database,
    })
    app.listen(3000, () => {
      console.log('server  created and started')
    })
  } catch (e) {
    process.exit(1)
  }
}
connectingsql()
app.get('/movies/', async (request, response) => {
  const query = `SELECT movie_name FROM movie`
  const result = await connection.all(query)
  const updated = result.map(eachname => ({
    movieName: eachname.movie_name,
  }))
  response.send(updated)
})

app.post('/movies/', async (request, response) => {
  const bodydetails = request.body
  const {directorId, movieName, leadActor} = bodydetails
  const query = `INSERT INTO movie (director_id,movie_name,lead_actor)
  VALUES("${directorId}","${movieName}","${leadActor}")`
  const result = await connection.run(query)
  response.send('Movie Successfully Added')
})

app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params

  const query = `
    SELECT *
    FROM movie WHERE movie_id=${movieId}
    
  `

  const result = await connection.get(query)

  response.send({
    movieId: result.movie_id,
    directorId: result.director_id,
    movieName: result.movie_name,
    leadActor: result.lead_actor,
  })
})

app.put('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const {directorId, movieName, leadActor} = request.body
  const query = `UPDATE movie SET director_id="${directorId}",movie_name="${movieName}",
  lead_actor="${leadActor}" WHERE movie_id=${movieId}`
  const result = await connection.run(query)
  response.send('Movie Details Updated')
})

app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const query = `delete from movie where movie_id=${movieId}`
  const result = await connection.run(query)
  response.send('Movie Removed')
})

app.get('/directors/', async (req, resp) => {
  const query = `select * from director`
  const result = await connection.all(query)
  const update = result.map(each => ({
    directorId: each.director_id,
    directorName: each.director_name,
  }))
  resp.send(update)
})

app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const query = `select movie_name from movie m JOIN director d 
  ON m.director_id=d.director_id
  WHERE d.director_id=${directorId}`
  const result = await connection.all(query)
  const update = result.map(each => ({
    movieName: each.movie_name,
  }))
  response.send(update)
})

module.exports = app
