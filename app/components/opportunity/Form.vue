<script setup lang="ts">
import type { CategorySlug, Commitment, OpportunityImage, OpportunityInput } from '#shared/types'
import type { PreparedImage } from '~/utils/image'

// <OpportunityForm submit-label="Publicar" :loading="saving" :errors="fieldErrors" @submit="save" />
// Publicar e editar uma oportunidade. Valida com as mesmas regras da API (secção 5 das regras
// de negócio); os erros que a API devolver chegam por `errors`, um por campo.
const props = withDefaults(
  defineProps<{
    submitLabel: string
    initial?: OpportunityInput
    /** Na edição: a galeria que a oportunidade já tem. */
    images?: OpportunityImage[]
    /** Vagas já ocupadas: na edição, `spots` não pode descer abaixo disto (RN-23). */
    spotsTaken?: number
    loading?: boolean
    errors?: Record<string, string>
    formError?: string
  }>(),
  { initial: undefined, images: () => [], spotsTaken: 0, errors: () => ({}), formError: '' },
)
const emit = defineEmits<{ submit: [data: OpportunityInput]; cancel: [] }>()

const today = todayInAngola()

const form = reactive({
  title: props.initial?.title ?? '',
  summary: props.initial?.summary ?? '',
  description: props.initial?.description ?? '',
  category: props.initial?.category ?? '',
  province: props.initial?.province ?? '',
  municipality: props.initial?.municipality ?? '',
  date: props.initial?.date ?? '',
  schedule: props.initial?.schedule ?? '',
  commitment: (props.initial?.commitment ?? 'pontual') as Commitment,
  spots: props.initial ? String(props.initial.spots) : '',
  requirements: props.initial?.requirements.join('\n') ?? '',
})

const local = reactive<Record<string, string>>({})
// Os erros da API substituem os locais do mesmo campo
const errorOf = (field: string) => props.errors[field] || local[field] || ''

const { categories, provinces } = useCatalog()
const categoryOptions = computed(() => categories.value.map((c) => ({ value: c.slug, label: c.label })))
const provinceOptions = computed(() => provinces.value.map((p) => ({ value: p, label: p })))

// Galeria (opcional): até 5 imagens, por ordem, e a primeira é a capa (a dos cartões). Cada imagem
// nova é preparada no navegador (reduzida, em WebP) e enviada em base64 (utils/image.ts); as que a
// oportunidade já tem vão pelo id.
interface GalleryItem {
  /** Chave estável para o v-for */
  key: string
  /** O data URL, para mostrar; nas novas, é também o que se envia */
  src: string
  /** Uma imagem que a oportunidade já tem: no PATCH, mantém-se pelo id */
  id?: string
  /** Uma imagem nova, preparada no navegador */
  prepared?: PreparedImage
}

const imageInput = ref<HTMLInputElement>()
const gallery = ref<GalleryItem[]>(props.images.map((image) => ({ key: image.id, src: image.dataUrl, id: image.id })))
const slotsLeft = computed(() => MAX_IMAGES - gallery.value.length)
const preparingImage = ref(false)
const draggingImage = ref(false)
const imageProblem = ref('')
let nextKey = 0

const imageError = computed(() => imageProblem.value || props.errors.images || '')
const removedCount = computed(() => props.images.filter((image) => !gallery.value.some((item) => item.id === image.id)).length)
const imageHint = computed(() => {
  const removed = removedCount.value
    ? `${removedCount.value === 1 ? 'A imagem que removeste é apagada' : 'As imagens que removeste são apagadas'} quando guardares. `
    : ''
  if (!slotsLeft.value) return `${removed}Já tens ${MAX_IMAGES} imagens, o máximo: remove uma para juntar outra.`
  return `${removed}Até ${MAX_IMAGES} imagens, JPEG, PNG ou WebP. A primeira é a capa, a que aparece nos cartões: muda a ordem com as setas. Cada uma é reduzida a 1600 px, convertida em WebP e enviada em base64. Sem imagens, o cartão mostra uma fotografia da causa.`
})

async function addImages(files: FileList | null | undefined) {
  const chosen = Array.from(files ?? [])
  if (!chosen.length || preparingImage.value) return
  imageProblem.value = ''
  const room = slotsLeft.value
  if (chosen.length > room) {
    imageProblem.value = room
      ? `Só cabem mais ${room} ${room === 1 ? 'imagem' : 'imagens'} (o máximo é ${MAX_IMAGES}): ficaram de fora ${chosen.length - room}.`
      : `Já tens ${MAX_IMAGES} imagens, o máximo: remove uma para juntar outra.`
  }
  preparingImage.value = true
  try {
    // Uma de cada vez: cada imagem aberta ocupa muita memória num telemóvel
    for (const file of chosen.slice(0, room)) {
      try {
        const prepared = await prepareImage(file)
        gallery.value.push({ key: `nova-${nextKey++}`, src: prepared.dataUrl, prepared })
      } catch (err) {
        imageProblem.value = `${file.name}: ${err instanceof ImageError ? err.message : 'não foi possível preparar a imagem.'}`
      }
    }
  } finally {
    preparingImage.value = false
    // Para se poder escolher outra vez o mesmo ficheiro
    if (imageInput.value) imageInput.value.value = ''
  }
}

function onImageDrop(event: DragEvent) {
  draggingImage.value = false
  void addImages(event.dataTransfer?.files)
}

function moveImage(index: number, step: -1 | 1) {
  const target = index + step
  const items = gallery.value
  if (target < 0 || target >= items.length) return
  ;[items[index], items[target]] = [items[target]!, items[index]!]
}

function removeImage(index: number) {
  gallery.value.splice(index, 1)
  imageProblem.value = ''
}

/**
 * O que vai em `images`: a galeria por ordem, com os ids das que ficam e o base64 das novas. Sem
 * mudanças, nada: ao publicar, a galeria fica vazia; no PATCH, fica tudo como estava.
 */
function imagesChange(): Pick<OpportunityInput, 'images'> {
  const items = gallery.value.map((item) => item.id ?? item.src)
  const before = props.images.map((image) => image.id)
  if (items.length === before.length && items.every((item, i) => item === before[i])) return {}
  return { images: items }
}

const requirementList = computed(() =>
  form.requirements
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean),
)

function lengthError(value: string, min: number, max: number) {
  const length = value.trim().length
  if (!length) return 'Campo obrigatório.'
  if (length < min) return `Usa pelo menos ${min} caracteres.`
  if (length > max) return `Usa no máximo ${max} caracteres.`
  return ''
}

function validate() {
  local.title = lengthError(form.title, 5, 140)
  local.summary = lengthError(form.summary, 10, 280)
  local.description = lengthError(form.description, 20, 5000)
  local.category = form.category ? '' : 'Escolhe a causa.'
  local.province = form.province ? '' : 'Escolhe a província.'
  local.municipality = lengthError(form.municipality, 2, 80)
  local.schedule = lengthError(form.schedule, 3, 120)

  // Uma data nova não pode ser anterior a hoje; a que já estava guardada pode ficar (RN-22)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) local.date = 'Indica a data.'
  else if (form.date < today && form.date !== props.initial?.date) local.date = 'A data não pode ser anterior a hoje.'
  else local.date = ''

  const spots = Number(form.spots)
  if (!Number.isInteger(spots) || spots < 1 || spots > 10_000) local.spots = 'Indica um número inteiro de 1 a 10 000.'
  else if (spots < props.spotsTaken) local.spots = `Já há ${props.spotsTaken} vagas ocupadas por voluntários.`
  else local.spots = ''

  const requirements = requirementList.value
  if (requirements.length > 10) local.requirements = 'No máximo 10 requisitos (um por linha).'
  else if (requirements.some((r) => r.length < 2 || r.length > 160))
    local.requirements = 'Cada requisito tem de 2 a 160 caracteres.'
  else local.requirements = ''

  return !Object.values(local).some(Boolean)
}

function onSubmit() {
  if (!validate() || preparingImage.value) return
  emit('submit', {
    title: form.title.trim(),
    summary: form.summary.trim(),
    description: form.description.trim(),
    category: form.category as CategorySlug,
    province: form.province,
    municipality: form.municipality.trim(),
    date: form.date,
    schedule: form.schedule.trim(),
    commitment: form.commitment,
    spots: Number(form.spots),
    requirements: requirementList.value,
    ...imagesChange(),
  })
}
</script>

<template>
  <form class="opp-form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="form.title" label="Título" required placeholder="Limpeza da praia da Ilha de Luanda" :error="errorOf('title')" />
    <BaseTextarea
      v-model="form.summary"
      label="Resumo"
      required
      :rows="2"
      :maxlength="280"
      hint="Aparece nos cartões das oportunidades (até 280 caracteres)."
      :error="errorOf('summary')"
    />
    <BaseTextarea
      v-model="form.description"
      label="Descrição"
      required
      :rows="6"
      :maxlength="5000"
      hint="O que vai acontecer, o que os voluntários vão fazer e o que oferecem."
      :error="errorOf('description')"
    />

    <div class="opp-image">
      <span id="opp-image-label" class="opp-image__label">Imagens (opcional, até {{ MAX_IMAGES }})</span>
      <!-- O input fica escondido mas focável: o rótulo abaixo é a área de escolher e largar -->
      <input
        id="opp-image-input"
        ref="imageInput"
        type="file"
        multiple
        :accept="IMAGE_ACCEPT"
        class="sr-only opp-image__input"
        aria-labelledby="opp-image-label"
        aria-describedby="opp-image-desc"
        :disabled="preparingImage || !slotsLeft"
        @change="addImages(($event.target as HTMLInputElement).files)"
      />

      <!-- A galeria, por ordem: a primeira é a capa -->
      <TransitionGroup v-if="gallery.length" tag="ol" name="opp-gallery" class="opp-gallery" aria-label="Imagens escolhidas, por ordem">
        <li v-for="(item, index) in gallery" :key="item.key" class="opp-gallery__item">
          <img :src="item.src" :alt="index === 0 ? 'Capa' : `${index + 1}.ª da galeria`" class="opp-gallery__img" />
          <span v-if="index === 0" class="opp-gallery__cover">Capa</span>
          <span v-if="item.prepared" class="opp-gallery__meta" :title="`${item.prepared.width} × ${item.prepared.height} px`">
            Nova · {{ formatBytes(item.prepared.bytes) }}
          </span>
          <div class="opp-gallery__actions">
            <button
              type="button"
              class="opp-gallery__btn"
              :disabled="index === 0 || preparingImage"
              :aria-label="index === 1 ? 'Tornar a imagem 2 a capa' : `Passar a imagem ${index + 1} para trás`"
              :title="index === 1 ? 'Tornar capa' : 'Para trás'"
              @click="moveImage(index, -1)"
            >
              <AppIcon name="arrow-left" :size="16" />
            </button>
            <button
              type="button"
              class="opp-gallery__btn"
              :disabled="index === gallery.length - 1 || preparingImage"
              :aria-label="`Passar a imagem ${index + 1} para a frente`"
              title="Para a frente"
              @click="moveImage(index, 1)"
            >
              <AppIcon name="arrow-right" :size="16" />
            </button>
            <button
              type="button"
              class="opp-gallery__btn opp-gallery__btn--remove"
              :disabled="preparingImage"
              :aria-label="`Remover a imagem ${index + 1}`"
              title="Remover"
              @click="removeImage(index)"
            >
              <AppIcon name="x" :size="16" />
            </button>
          </div>
        </li>
      </TransitionGroup>

      <label
        v-if="slotsLeft > 0"
        for="opp-image-input"
        class="opp-image__drop"
        :class="{ 'is-dragging': draggingImage, 'is-busy': preparingImage, 'is-compact': gallery.length }"
        @dragover.prevent="draggingImage = true"
        @dragleave="draggingImage = false"
        @drop.prevent="onImageDrop"
      >
        <span class="opp-image__icon"><AppIcon name="image" :size="24" /></span>
        <strong aria-live="polite">
          {{ preparingImage ? 'A preparar as imagens…' : gallery.length ? 'Juntar mais imagens' : 'Escolher imagens' }}
        </strong>
        <span class="muted">
          ou arrasta-as para aqui · {{ gallery.length ? `cabem mais ${slotsLeft}` : `até ${MAX_IMAGES}` }}
        </span>
      </label>

      <p id="opp-image-desc" class="opp-image__hint" :class="{ 'opp-form__error': imageError }" :role="imageError ? 'alert' : undefined">
        {{ imageError || imageHint }}
      </p>
    </div>

    <div class="opp-form__row">
      <div class="opp-form__field">
        <BaseSelect v-model="form.category" label="Causa" placeholder="Escolhe a causa" :options="categoryOptions" />
        <p v-if="errorOf('category')" class="opp-form__error">{{ errorOf('category') }}</p>
      </div>
      <fieldset class="opp-form__commitment">
        <legend>Compromisso</legend>
        <label>
          <input v-model="form.commitment" type="radio" value="pontual" />
          <span><strong>Pontual</strong> · acontece num dia</span>
        </label>
        <label>
          <input v-model="form.commitment" type="radio" value="recorrente" />
          <span><strong>Recorrente</strong> · repete-se a partir da data</span>
        </label>
      </fieldset>
    </div>

    <div class="opp-form__row">
      <div class="opp-form__field">
        <BaseSelect v-model="form.province" label="Província" placeholder="Escolhe a província" :options="provinceOptions" />
        <p v-if="errorOf('province')" class="opp-form__error">{{ errorOf('province') }}</p>
      </div>
      <BaseInput v-model="form.municipality" label="Município ou bairro" required placeholder="Cazenga" :error="errorOf('municipality')" />
    </div>

    <div class="opp-form__row">
      <BaseInput
        v-model="form.date"
        :label="form.commitment === 'recorrente' ? 'Data de início' : 'Data'"
        type="date"
        required
        :error="errorOf('date')"
      />
      <BaseInput
        v-model="form.schedule"
        label="Horário"
        required
        :placeholder="form.commitment === 'recorrente' ? '09:00 – 12:00 · aos sábados' : '07:30 – 11:30'"
        :error="errorOf('schedule')"
      />
    </div>

    <BaseInput
      v-model="form.spots"
      label="Vagas"
      type="number"
      required
      :hint="spotsTaken ? `Já há ${spotsTaken} vagas ocupadas: não podes descer abaixo disso.` : 'Quantos voluntários precisas (1 a 10 000).'"
      :error="errorOf('spots')"
      class="opp-form__spots"
    />

    <BaseTextarea
      v-model="form.requirements"
      label="Requisitos (opcional)"
      :rows="4"
      placeholder="Maior de 16 anos&#10;Calçado fechado"
      hint="Um por linha, até 10."
      :error="errorOf('requirements')"
    />

    <p v-if="formError" class="opp-form__form-error" role="alert">{{ formError }}</p>

    <div class="opp-form__actions">
      <BaseButton type="submit" variant="primary" size="lg" :loading="loading" :disabled="preparingImage">
        {{ submitLabel }}
      </BaseButton>
      <BaseButton variant="ghost" size="lg" @click="emit('cancel')">Cancelar</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.opp-form {
  display: grid;
  gap: var(--space-4);
}

.opp-form__row {
  display: grid;
  gap: var(--space-4);
}

@media (min-width: 720px) {
  .opp-form__row {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}

.opp-form__field {
  display: grid;
  gap: 0.4rem;
}

.opp-form__error {
  font-size: var(--text-xs);
  color: var(--color-danger);
}

.opp-form__spots {
  max-width: 260px;
}

.opp-form__commitment {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.opp-form__commitment legend {
  margin-bottom: 0.4rem;
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
}

.opp-form__commitment label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  cursor: pointer;
}

.opp-form__commitment input {
  accent-color: var(--kc-forest);
}

.opp-form__form-error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
}

.opp-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.opp-image {
  display: grid;
  gap: 0.4rem;
}

.opp-image__label {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
}

.opp-image__drop {
  display: grid;
  justify-items: center;
  gap: var(--space-1);
  padding: var(--space-6) var(--space-4);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-md);
  background: var(--kc-cream);
  font-size: var(--text-sm);
  text-align: center;
  cursor: pointer;
  transition: border-color var(--dur-base) var(--ease), background var(--dur-base) var(--ease);
}

.opp-image__drop:hover,
.opp-image__drop.is-dragging {
  border-color: var(--kc-forest);
  background: var(--kc-mint);
}

.opp-image__drop.is-busy {
  cursor: progress;
  opacity: 0.7;
}

/* O input está escondido: o foco do teclado aparece na área de escolher */
.opp-image__input:focus-visible ~ .opp-image__drop {
  outline: 2px solid var(--kc-forest);
  outline-offset: 2px;
}

.opp-image__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
}

.opp-image__drop.is-compact {
  padding: var(--space-4);
}

.opp-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.opp-gallery__item {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--kc-mint);
}

/* A capa ocupa um quadrado de 2 × 2: é a imagem que aparece nos cartões */
.opp-gallery__item:first-child {
  grid-column: span 2;
  grid-row: span 2;
  outline: 2px solid var(--kc-forest);
  outline-offset: -2px;
}

.opp-gallery__img {
  display: block;
  width: 100%;
  height: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.opp-gallery__cover,
.opp-gallery__meta {
  position: absolute;
  top: var(--space-2);
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: var(--text-xs);
  font-weight: 600;
}

.opp-gallery__cover {
  left: var(--space-2);
  background: var(--kc-forest);
  color: var(--kc-white);
}

.opp-gallery__meta {
  right: var(--space-2);
  background: rgb(0 0 0 / 0.6);
  color: var(--kc-white);
}

.opp-gallery__actions {
  position: absolute;
  right: var(--space-2);
  bottom: var(--space-2);
  display: flex;
  gap: var(--space-1);
}

.opp-gallery__btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: rgb(0 0 0 / 0.6);
  color: var(--kc-white);
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease), scale var(--dur-fast) var(--ease);
}

.opp-gallery__btn:hover:not(:disabled) {
  background: rgb(0 0 0 / 0.85);
}

.opp-gallery__btn--remove:hover:not(:disabled) {
  background: var(--color-danger);
}

.opp-gallery__btn:active:not(:disabled) {
  scale: 0.92;
}

.opp-gallery__btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.opp-gallery__btn:focus-visible {
  outline: 2px solid var(--kc-white);
  outline-offset: 1px;
}

/* Ao mudar a ordem, as imagens deslizam para o lugar novo */
.opp-gallery-move {
  transition: transform 0.3s var(--ease-out);
}

.opp-gallery-enter-active {
  transition: opacity 0.3s var(--ease-out), scale 0.3s var(--ease-out);
}

.opp-gallery-enter-from {
  opacity: 0;
  scale: 0.92;
}

@media (prefers-reduced-motion: reduce) {
  .opp-gallery-move,
  .opp-gallery-enter-active {
    transition: none;
  }
}

.opp-image__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.opp-image__hint.opp-form__error {
  color: var(--color-danger);
}
</style>
