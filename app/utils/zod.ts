import { z } from 'zod'

// O zod testa `new Function` para acelerar a validação. A política de conteúdo recusa (é o que
// queremos), e cada teste viraria um erro no console: já começa sem ele.
z.config({ jitless: true })

export { z }
