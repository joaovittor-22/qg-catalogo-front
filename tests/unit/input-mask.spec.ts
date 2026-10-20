import { mount } from '@vue/test-utils'
import { computed, nextTick } from 'vue'
import { beforeAll, describe, expect, it } from 'vitest'
import { formatCep, parseMoneyInput } from '../../app/utils/masks'
import { formatPhone } from '../../app/utils/phone'
import UiInput from '../../app/components/ui/input/index.vue'

// O componente conta com os auto-imports do Nuxt, que o vitest puro nao tem.
beforeAll(() => {
  Object.assign(globalThis, {
    computed,
    nextTick,
    formatPhone,
    formatCep,
    parseMoneyInput,
    formatCurrency: (v: number) => String(v),
  })
})

/**
 * O que importa aqui e o que aparece no campo, nao so o valor interno:
 * houve um caso em que a mascara truncava o modelo mas o <input> seguia
 * mostrando tudo que foi digitado.
 */
async function digitar(mask: 'phone' | 'cep', texto: string) {
  const wrapper = mount(UiInput, { props: { mask, modelValue: '' } })
  const input = wrapper.find('input')
  const el = input.element

  // Digita caractere a caractere, como o navegador: o usuario acrescenta ao
  // que ja esta no campo e o evento input dispara. Nao usamos setValue
  // porque ele sincroniza o DOM por fora e esconde o defeito.
  for (const ch of texto) {
    el.value = el.value + ch
    await input.trigger('input')
    await wrapper.vm.$nextTick()
    await new Promise((r) => setTimeout(r, 0))
  }
  return { wrapper, input }
}

describe('UiInput com máscara', () => {
  it('telefone: barra os dígitos que passam do formato brasileiro', async () => {
    const { wrapper, input } = await digitar('phone', '5555555566666666666666')

    expect(wrapper.props('modelValue') ?? input.element.value).toBeDefined()
    expect(input.element.value).toBe('+55 (55) 55555-5666')
    expect(input.element.value.replace(/\D/g, '')).toHaveLength(13)
  })

  it('telefone: o campo exibe o valor formatado, nao o que foi digitado', async () => {
    const { input } = await digitar('phone', '62988887777')
    expect(input.element.value).toBe('+55 (62) 98888-7777')
  })

  it('telefone: ignora letras e simbolos', async () => {
    const { input } = await digitar('phone', 'abc62def98888xyz7777!!!')
    expect(input.element.value).toBe('+55 (62) 98888-7777')
  })

  it('cep: para em 8 dígitos', async () => {
    const { input } = await digitar('cep', '740050101234567')
    expect(input.element.value).toBe('74005-010')
  })
})
