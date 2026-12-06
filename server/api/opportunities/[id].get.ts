// GET /api/opportunities/:id
export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  const opportunity = opportunities.find((o) => o.id === id)

  if (!opportunity) {
    throw createError({ statusCode: 404, message: 'Oportunidade não encontrada' })
  }

  return opportunity
})
