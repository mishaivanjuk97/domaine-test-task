import { formatMoney } from '@theme/money-formatting';

if (!customElements.get('product-card-custom')) {
  class ProductCardCustom extends HTMLElement {
    connectedCallback() {
      this.variants = JSON.parse(
        this.querySelector('script[data-variants]')?.textContent || '[]'
      );
      this.moneyFormat = this.dataset.moneyFormat || '${{amount}}';
      this.currency = this.dataset.currency || 'USD';

      this.translations = {
        onSale: this.dataset.tOnSale,
        selectedColor: this.dataset.tSelectedColor,
        soldOutNotice: this.dataset.tSoldOutNotice,
        salePriceLabel: this.dataset.tSalePriceLabel,
      };

      this.domElements = {
        imageContainer: this.querySelector('.js-image-container'),
        primaryImage: this.querySelector('.js-primary-image'),
        hoverImage: this.querySelector('.js-hover-image'),
        priceContainer: this.querySelector('.js-price-container'),
        saleBadge: this.querySelector('.js-sale-badge'),
        titleLink: this.querySelector('.js-title-link'),
        swatchContainer: this.querySelector('.js-swatch-container'),
      };

      this.liveRegion = document.createElement('div');
      this.liveRegion.setAttribute('role', 'status');
      this.liveRegion.className = 'tw:sr-only';
      this.appendChild(this.liveRegion);

      this.domElements.swatchContainer?.addEventListener('change', this.onSwatchChange.bind(this));
    }

    onSwatchChange(e) {
      const input = e.target;
      const variantId = +input.dataset.variantId;
      const variant = this.variants.find((v) => v.id === variantId);
      if (!variant) return;

      this.updateImages(variant);
      this.updatePrice(variant);
      this.updateUrls(variant);
      this.updateBadge(variant);

      const colorMsg = this.translations.selectedColor.replace('{{ color }}', input.dataset.optionValue);
      const soldOutMsg = variant.available ? '' : ` ${this.translations.soldOutNotice}`;
      this.liveRegion.textContent = `${colorMsg}${soldOutMsg}`;
    }

    updateImages(variant) {
      const primary = this.domElements.primaryImage;
      if (primary && variant.featured_image) {
        const src = variant.featured_image.src;
        primary.src = src;
        primary.srcset = this.buildSrcset(src);
        primary.alt = variant.featured_image.alt || variant.title;
      }

      const hover = this.domElements.hoverImage;
      if (!hover) return;

      if (variant.hover_image) {
        const src = variant.hover_image.src;
        hover.src = src;
        hover.srcset = this.buildSrcset(src);
        hover.style.display = '';
      } else {
        hover.style.display = 'none';
      }
    }

    updatePrice(variant) {
      const container = this.domElements.priceContainer;
      if (!container) return;

      const isOnSale =
        variant.compare_at_price && variant.compare_at_price > variant.price;
      const price = formatMoney(variant.price, this.moneyFormat, this.currency);
      const compare = isOnSale ? formatMoney(variant.compare_at_price, this.moneyFormat, this.currency) : '';

      if (isOnSale) {
        container.innerHTML =
          `<span class="tw:text-[14px] tw:leading-[16px] tw:font-normal tw:text-body tw:line-through" aria-hidden="true">
            ${compare}
          </span>` +
          `<span class="tw:text-[14px] tw:leading-[16px] tw:font-normal tw:text-sale" aria-hidden="true">
            ${price}
          </span>`;
        const label = this.translations.salePriceLabel
          .replace('{{ price }}', price)
          .replace('{{ compare_at_price }}', compare);
        container.setAttribute('aria-label', label);
      } else {
        container.innerHTML = `<span class="tw:text-[14px] tw:leading-[16px] tw:font-normal tw:text-body">${price}</span>`;
        container.setAttribute('aria-label', price);
      }
    }

    updateUrls(variant) {
      const url = `${this.dataset.productUrl}?variant=${variant.id}`;
      this.domElements.imageContainer.href = url;
      this.domElements.titleLink.href = url;
    }

    updateBadge(variant) {
      const isOnSale =
        variant.compare_at_price && variant.compare_at_price > variant.price;

      if (this.domElements.saleBadge) {
        this.domElements.saleBadge.style.display = isOnSale ? '' : 'none';
      } else if (isOnSale && this.domElements.imageContainer) {
        const badge = document.createElement('span');
        badge.className =
          'js-sale-badge tw:absolute tw:top-5 tw:left-5 tw:z-1 tw:inline-block tw:py-[6px] tw:px-[15px] tw:text-[15px] tw:leading-[16px] tw:font-medium tw:font-badge tw:text-badge tw:border tw:border-badge tw:rounded-full tw:bg-white';
        badge.textContent = this.translations.onSale;
        this.domElements.imageContainer.prepend(badge);
        this.domElements.saleBadge = badge;
      }
    }

    buildSrcset(base) {
      return [300, 450, 600, 900]
        .map((w) => `${base}&width=${w} ${w}w`)
        .join(', ');
    }
  }

  customElements.define('product-card-custom', ProductCardCustom);
}
