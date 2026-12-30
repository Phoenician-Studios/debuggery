> A **signal form** is an Angular form whose data lives in a signal. `form` puts a tree of fields around that data, with the validation rules for each field.

Checking what someone typed is the easy part of a form. The hard part is telling them at the right moment. A form that complains before they've typed anything is annoying. One that only disables its button leaves them guessing what's missing. And some mistakes are only known to the server, long after every field looked fine.

A signal form keeps track of all this for each field: its value, its errors, and whether the person has been there yet.

A shop rents out boats. Customers choose the day they collect one and the day they return it. The rules go into a file of their own, because they have nothing to do with how the page looks:

```ts rental-rules.ts
import { required, schema, validate } from '@angular/forms/signals';

export interface Rental {
  from: string;
  until: string;
}

export const rentalRules = schema<Rental>((rental) => {
  required(rental.from, { message: 'Choose the day you collect the boat' });
  required(rental.until, { message: 'Choose the day you return it' });
  validate(rental.until, ({ value, valueOf }) =>
    value() !== '' && value() < valueOf(rental.from)
      ? { kind: 'order', message: 'This is before you collect it' }
      : undefined,
  );
});
```

```ts rental-page.ts
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, type TreeValidationResult } from '@angular/forms/signals';
import { FieldErrors } from './field-errors';
import { RentalApi } from './rental-api';
import { rentalRules, type Rental } from './rental-rules';

@Component({
  selector: 'app-rental-page',
  imports: [FieldErrors, FormField, FormRoot],
  template: `
    <form [formRoot]="rentalForm">
      <div>
        <label>From <input type="date" [formField]="rentalForm.from" /></label>
        <app-field-errors [field]="rentalForm.from()" />
      </div>
      <div>
        <label>Until <input type="date" [formField]="rentalForm.until" /></label>
        <app-field-errors [field]="rentalForm.until()" />
      </div>
      <button>Reserve</button>
      <p role="status">{{ message() }}</p>
    </form>
  `,
})
export class RentalPage {
  private readonly api = inject(RentalApi);
  private readonly rental = signal<Rental>({ from: '', until: '' });
  protected readonly message = signal('');
  protected readonly rentalForm = form(this.rental, rentalRules, {
    submission: { action: () => this.reserve() },
  });

  private async reserve(): Promise<TreeValidationResult> {
    this.message.set('');
    const isFree = await this.api.reserve(this.rental());
    if (!isFree) {
      const message = 'All boats are taken that day';
      return { kind: 'taken', message, fieldTree: this.rentalForm.from };
    }
    this.message.set('Your boat is reserved');
    this.rentalForm().reset({ from: '', until: '' });
    return undefined;
  }
}
```

```ts field-errors.ts
import { Component, input } from '@angular/core';
import type { FieldState } from '@angular/forms/signals';

@Component({
  selector: 'app-field-errors',
  template: `
    @if (field().touched()) {
      @for (error of field().errors(); track error.kind) {
        <p role="alert">{{ error.message }}</p>
      }
    }
  `,
})
export class FieldErrors {
  readonly field = input.required<FieldState<string>>();
}
```

```ts hidden rental-api.ts
import { Service } from '@angular/core';
import { sent } from '../page';
import type { Rental } from './rental-rules';

@Service()
export class RentalApi {
  reserve({ from, until }: Rental): Promise<boolean> {
    sent(`POST /rentals, ${from} to ${until}`);
    return new Promise((resolve) => setTimeout(() => resolve(from !== '2027-05-04'), 200));
  }
}
```

```ts hidden
import { open } from '../page';
import { RentalPage } from './rental-page';

const page = await open(RentalPage);
await page.click('Reserve');
await page.type('2027-05-04', 'From');
await page.type('2027-05-03', 'Until');
await page.type('2027-05-05', 'Until');
await page.click('Reserve');
await page.click('Reserve');
await page.wait(200);
```

```output
Open the page
  Page:
    From ""
    Until ""
    [Reserve]
Click "Reserve"
  Page:
    From ""
    Choose the day you collect the boat
    Until ""
    Choose the day you return it
Type "2027-05-04" into "From"
  Page:
    From "2027-05-04"
    Until ""
    Choose the day you return it
Type "2027-05-03" into "Until"
  Page:
    From "2027-05-04"
    Until "2027-05-03"
    This is before you collect it
Type "2027-05-05" into "Until"
  Page:
    From "2027-05-04"
    Until "2027-05-05"
Click "Reserve"
  Request: POST /rentals, 2027-05-04 to 2027-05-05
  Page: (no change)
Click "Reserve"
  Page: (no change)
Wait 200 ms
  Page:
    From "2027-05-04"
    All boats are taken that day
    Until "2027-05-05"
```

Nothing complains when the page opens. Clicking "Reserve" marks every field as **touched**, and `FieldErrors` shows a message only for a field that is. Leaving a field does the same for that one field, so someone who fills in the form from top to bottom sees one message at a time.

- **The action runs only when all rules are met.** The first click sent nothing.
- **It doesn't run twice at once.** The third click came while the request was on its way, and was ignored.
- **An error from the server belongs to a field.** With `fieldTree`, "All boats are taken that day" appears where the other messages do. It goes away as soon as the customer picks another day.

A request can also fail because the connection drops. Catch that in the action, and return an error without a `fieldTree`. It then belongs to the form as a whole, and `rentalForm().errors()` has it.

## One copy of the data

`rental` is the only place that holds the two dates. Typing changes the signal, and setting the signal changes what's on the page. A rule that needs a second field reads it with `valueOf`, and runs again when either of the two changes.

Common rules such as `email`, `min` and `pattern` are built in. Since your rules don't need a page, neither do their tests. Give `form` a signal and `rentalRules`, and check what `errorSummary()` returns.

## Keep the button enabled

It's tempting to disable "Reserve" until everything is filled in. Then someone who missed a field has a button that doesn't work, and nothing that says why. Let them click it, and show them what's missing.

## Forms in existing code

Signal forms have been stable since Angular 22, so many existing projects have one of the two older kinds:

- **Template-driven forms** use `ngModel` in the template, and Angular creates the form from it. That's enough for a small form.
- **Reactive forms** build a `FormGroup` in the class. The validators are functions, so you can test the rules without a page.

Three things about reactive forms often cause bugs:

- `valueChanges` is an observable, so you have to unsubscribe from it.
- `value` leaves out the fields that are disabled. `getRawValue()` includes them.
- `reset()` sets fields to `null`, unless they were made with `nonNullable`.

Whichever kind you use, the server has to check everything again, because anybody can send it a request without using your page.

## Explain it

Answer out loud before you open the points: **what's the difference between template-driven, reactive and signal forms?**

<details>
<summary>What a good answer covers</summary>

- With template-driven forms, you put `ngModel` in the template, and Angular creates the form from it. That's enough for a small form.
- With reactive forms, you build a `FormGroup` in the class. The validators are functions, so you can test the rules without a page.
- With signal forms, the data is in a signal of your own, and `form` adds the rules and the state of each field. They've been stable since Angular 22.
- In all three, show an error once the person has been to the field, and not before they've typed anything.
- The server has to check everything again, whichever kind you use.

</details>
