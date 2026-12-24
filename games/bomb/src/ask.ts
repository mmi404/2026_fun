/** The question and its stamped answer panels, printed on the lower half of the label. */
export function drawQuestion(
  host: HTMLElement,
  { q, options }: { q: string; options: readonly { id: string; text: string }[] },
): void {
  host.querySelector('.q')!.textContent = q;
  host.querySelector('.choices')!.replaceChildren(
    ...options.map(({ id, text }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'panel choice';
      button.dataset.option = id;
      button.textContent = text;
      return button;
    }),
  );
}
