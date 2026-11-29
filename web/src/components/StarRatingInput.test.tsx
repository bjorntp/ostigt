import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { StarRatingInput } from './StarRatingInput';
import { starKinds } from './Stars';

function Harness({ initial = null }: { initial?: number | null }) {
  const [value, setValue] = useState<number | null>(initial);
  return (
    <>
      <span id="label">Ditt betyg</span>
      <StarRatingInput value={value} onChange={setValue} aria-labelledby="label" />
    </>
  );
}

describe('StarRatingInput', () => {
  it('changes in half steps with the arrow keys and clears with Backspace', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const slider = screen.getByRole('slider', { name: 'Ditt betyg' });

    slider.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', '1.5');

    await user.keyboard('{End}');
    expect(slider).toHaveAttribute('aria-valuetext', '5 av 5 stjärnor');

    await user.keyboard('{ArrowLeft}');
    expect(slider).toHaveAttribute('aria-valuenow', '4.5');

    await user.keyboard('{Backspace}');
    expect(slider).toHaveAttribute('aria-valuetext', 'Inget betyg');
  });

  it('clears with the Rensa button', async () => {
    const user = userEvent.setup();
    render(<Harness initial={3} />);

    await user.click(screen.getByRole('button', { name: 'Rensa' }));

    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.queryByRole('button', { name: 'Rensa' })).not.toBeInTheDocument();
  });
});

describe('starKinds', () => {
  it('splits a rating into full, half and empty stars', () => {
    expect(starKinds(3.5)).toEqual(['full', 'full', 'full', 'half', 'empty']);
    expect(starKinds(null)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
  });
});
