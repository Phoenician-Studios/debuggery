> A **signal form** is an Angular form whose data lives in a signal. `form` puts a tree of fields around that data, with the validation rules for each field.

Angular has had two ways to build forms for years: **template-driven forms** with `ngModel` in the template, and **reactive forms** with `FormGroup` in the class. Since version 22 there's a third that's ready for use, built on signals. Start new forms with it. You'll still meet the other two in existing code.

You keep your data in an ordinary signal. `form` puts a tree of fields around it, with the rules.

The second argument lists those rules. `path.email` points at a field, and each rule says what to check there and what to tell the person. (`runInInjectionContext` is only needed because this example has no component around it.)

```ts
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { email, form, min, required, validate } from '@angular/forms/signals';

const booking = signal({ email: '', nights: 0, arrival: '', departure: '' });

const bookingForm = TestBed.runInInjectionContext(() =>
  form(booking, (path) => {
    required(path.email, { message: 'We need your email' });
    email(path.email, { message: 'That is not an email address' });
    min(path.nights, 1, { message: 'Stay at least one night' });
    validate(path.departure, ({ value, valueOf }) =>
      value() < valueOf(path.arrival) ? { kind: 'order', message: 'You leave too early' } : null,
    );
  }),
);

const problems = () =>
  bookingForm()
    .errorSummary()
    .map((error) => error.message);
console.log(problems());

booking.set({ email: 'ana', nights: 2, arrival: '2027-05-04', departure: '2027-05-02' });
console.log(problems());

bookingForm.email().value.set('ana@example.com');
bookingForm.departure().value.set('2027-05-06');
console.log(problems(), bookingForm().valid());
console.log(booking().email);
```

```output
[ 'We need your email', 'Stay at least one night' ]
[ 'That is not an email address', 'You leave too early' ]
[] true
ana@example.com
```

There's one copy of the data. Changing a field changes `booking`, and the other way round. A rule about two fields can read the other with `valueOf`, and runs again when either changes.

This is a plain function and some data, so you can test the rules without drawing anything.

## On the page

`[formField]` connects an input. Don't show a message the moment the page opens. Wait until the person has been in the field and left it, which is what `touched` means.

```ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  selector: 'app-name',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="nameForm">
      <label>Name <input [formField]="nameForm.name" /></label>
      @if (nameForm.name().touched()) {
        @for (error of nameForm.name().errors(); track error.kind) {
          <p role="alert">{{ error.message }}</p>
        }
      }
      <button>Save</button>
    </form>
  `,
})
class NamePage {
  private readonly person = signal({ name: '' });
  protected readonly nameForm = form(
    this.person,
    (path) => required(path.name, { message: 'What should we call you?' }),
    {
      submission: {
        action: async (field) => {
          const { name } = field().value();
          console.log(`  sending ${name}`);
          return name === 'admin'
            ? { kind: 'taken', message: 'That one is taken', fieldTree: field.name }
            : undefined;
        },
      },
    },
  );
}

const fixture = TestBed.createComponent(NamePage);
const page: HTMLElement = fixture.nativeElement;
document.body.append(page);
const alertText = () => page.querySelector('[role=alert]')?.textContent ?? 'no message';

async function save(name: string): Promise<void> {
  const input = page.querySelector('input');
  if (!input) return;
  input.value = name;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  page.querySelector('button')?.click();
  await fixture.whenStable();
  console.log(`"${name}": ${alertText()}`);
}

await fixture.whenStable();
console.log(`at first: ${alertText()}`);
await save('');
await save('admin');
await save('Ana');
```

```output
at first: no message
"": What should we call you?
  sending admin
"admin": That one is taken
  sending Ana
"Ana": no message
```

- Pressing Save marks every field as touched, so all the messages appear. The action only runs when the form is valid.
- A second press while the first is on its way does nothing.
- An error from the server can name the field it belongs to, and shows up in the same place as the others.

Don't disable the Save button while something is wrong. People then have to guess what's missing. Let them press it, and show them.

## The older ways

In `FormGroup` code, look out for three things: `valueChanges` needs unsubscribing, `value` leaves out disabled fields while `getRawValue()` doesn't, and `reset()` sets fields to `null` unless they were made with `nonNullable`.

Whichever you use, the server checks everything again.
