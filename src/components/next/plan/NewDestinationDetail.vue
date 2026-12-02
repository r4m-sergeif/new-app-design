<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import IconButton from '@/components/ui/IconButton.vue'
import Segmented from '@/components/ui/Segmented.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import TextField from '@/components/ui/TextField.vue'
import RealMap from '@/components/shared/RealMap.vue'
import FieldStack from '@/components/ui/FieldStack.vue'
import Stepper from '@/components/ui/Stepper.vue'
import { protoSettings } from '@/modules/proto/board-screens'

interface ServiceCategoryOption {
  value: string
  label: string
}

const serviceCategories: ServiceCategoryOption[] = [
  {
    value: `delivery`,
    label: `Delivery`,
  },
  {
    value: `pickup`,
    label: `Pickup`,
  },
  {
    value: `service`,
    label: `Service`,
  },
]
const address2 = ref(``)
const alias = ref(``)
const phone = ref(``)
const serviceCategory = ref(`delivery`)
const serviceMinutes = ref(5)
const verticalLineXs = Array.from(
  {
    length: 9,
  },
  (_, index) => -40 + index * 56,
)
const horizontalLineYs = Array.from(
  {
    length: 22,
  },
  (_, index) => -60 + index * 20,
)
</script>

<template>
  <NextScope>
    <div class="detail">
      <div class="map">
        <template v-if="protoSettings.design === `next`">
          <RealMap bare :statuses="[]" :center="[40.75362, -73.97637]" :zoom="16.4" :inset-top="62" />
          <svg class="map__pin" width="64" height="64" viewBox="-32 -48 64 64" aria-hidden="true">
            <g transform="scale(1.35)" class="map__mark">
              <path
                d="M-10-27H10Q12-27 12-25V-6Q12-4 10-4H4L0 0-4-4H-10Q-12-4-12-6V-25Q-12-27-10-27Z"
                fill="#FF6400"
                stroke="#fff"
                stroke-opacity="0.95"
                stroke-width="1.5"
              ></path>
            </g>
          </svg>
        </template>
        <svg
          v-else
          class="map__svg"
          viewBox="0 0 368 290"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="368" height="290" fill="var(--c-map-land)"></rect>
          <g transform="rotate(13 184 150)" stroke="var(--c-map-road)" stroke-linecap="round">
            <line
              v-for="(x, index) in verticalLineXs"
              :key="`a${index}`"
              :x1="x"
              y1="-80"
              :x2="x"
              y2="380"
              :stroke-width="index % 3 == 1 ? 7 : 4"
            ></line>
            <line
              v-for="(y, index) in horizontalLineYs"
              :key="`s${index}`"
              x1="-80"
              :y1="y"
              x2="460"
              :y2="y"
              :stroke-width="index % 5 == 0 ? 5 : 2.5"
            ></line>
          </g>
          <rect
            x="236"
            y="40"
            width="70"
            height="44"
            rx="4"
            fill="var(--c-map-park)"
            transform="rotate(13 271 62)"
          ></rect>
          <polygon points="-10,250 120,320 -10,320" fill="var(--c-map-water)"></polygon>
          <circle cx="184" cy="176" r="34" fill="var(--c-pin)" opacity="0.12"></circle>
          <path
            d="M184 176c-2-6-16-14-16-28a16 16 0 0 1 32 0c0 14-14 22-16 28z"
            fill="var(--c-pin)"
            stroke="var(--c-surface)"
            stroke-width="2.5"
          ></path>
          <circle cx="184" cy="148" r="6" fill="var(--c-surface)"></circle>
        </svg>
        <StatusBar />
        <div class="map__close">
          <IconButton icon="close" label="Close" float />
        </div>
        <button class="map__adjust" type="button"><Icon name="pin" :size="15" :stroke="2.2" />Adjust Pin</button>
      </div>
      <section class="sheet">
        <div class="sheet__grabber"></div>
        <div class="sheet__scroll">
          <header class="head">
            <div class="head__text">
              <span class="head__badge"><Icon name="check" :size="13" :stroke="2.8" />Destination Added</span>
              <h1 class="head__street">200 Park Ave</h1>
              <p class="head__city">New York, NY 10166, USA</p>
            </div>
            <IconButton icon="more" label="More actions" />
          </header>
          <FieldStack>
            <TextField
              v-model="address2"
              label="Address 2"
              placeholder="Apartment, suite or floor"
              icon="home"
            />
            <TextField
              v-model="alias"
              label="Alias"
              placeholder="Customer or business name"
              icon="note"
            />
            <TextField
              v-model="phone"
              label="Phone"
              placeholder="Phone number"
              icon="phone"
              type="tel"
            />
          </FieldStack>
          <SectionHeader class="detail__h" title="Service Category" />
          <Segmented v-model="serviceCategory" class="detail__seg" :options="serviceCategories" />
          <FormGroup class="detail__group">
            <FormRow label="Service Time" :value="`${serviceMinutes} min`">
              <Stepper v-model="serviceMinutes" :min="1" />
            </FormRow>
          </FormGroup>
        </div>
        <footer class="sheet__footer">
          <AppButton block>Add Next Destination</AppButton>
          <AppButton variant="quiet" icon="list" block size="small">Go to Route</AppButton>
        </footer>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.detail {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.map {
  flex: none;
  height: 196px;
  position: relative;
}
.map__pin {
  position: absolute;
  top: 81px;
  left: calc(50% - 32px);
  overflow: visible;
}
.map__mark {
  filter: drop-shadow(0 1px 1.6px #0000002e);
}
.map__svg {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.map__close {
  top: 58px;
  left: var(--sp-gutter);
  position: absolute;
}
.map__adjust {
  right: var(--sp-gutter);
  background: var(--c-surface);
  height: 44px;
  box-shadow: var(--shadow-float);
  color: var(--c-primary);
  cursor: pointer;
  border: none;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  display: inline-flex;
  position: absolute;
  bottom: 40px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.sheet {
  z-index: 2;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-bg);
  min-height: 0;
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  flex: 1;
  margin-top: -24px;
  display: flex;
  position: relative;
}
.sheet__grabber {
  background: var(--c-line-strong);
  border-radius: 3px;
  flex: none;
  width: 36px;
  height: 5px;
  margin: 10px auto 0;
}
.sheet__scroll {
  min-height: 0;
  padding: 0 var(--sp-gutter) 24px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.head {
  align-items: flex-start;
  gap: 12px;
  padding: 14px 0 18px;
  display: flex;
}
.head__text {
  flex: 1;
  min-width: 0;
}
.head__badge {
  background: var(--c-success-soft);
  height: 26px;
  color: color-mix(in srgb, var(--c-success) 70%, #000);
  border-radius: 999px;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.head__street {
  margin: 10px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.head__city {
  color: var(--c-text-2);
  margin: 2px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.detail__h {
  margin-top: 20px;
}
.detail__seg {
  margin-top: 12px;
}
.detail__group {
  margin-top: 16px;
}
.sheet__footer {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex-direction: column;
  flex: none;
  gap: 6px;
  display: flex;
}
</style>
