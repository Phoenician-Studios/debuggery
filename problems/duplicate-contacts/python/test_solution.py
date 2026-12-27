import unittest

from solution import Contact, without_duplicates


class WithoutDuplicatesTest(unittest.TestCase):
    def test_keeps_the_first_contact_for_each_email(self):
        ana = Contact("Ana", "ana@example.com")
        bo = Contact("Bo", "bo@example.com")
        ana_again = Contact("Ana M.", "ana@example.com")

        self.assertEqual(without_duplicates([ana, bo, ana_again]), [ana, bo])

    def test_ignores_capital_letters(self):
        contacts = [Contact("Cy", "cy@example.com"), Contact("Cy", "CY@example.com")]
        self.assertEqual(len(without_duplicates(contacts)), 1)

    def test_no_contacts_gives_an_empty_list(self):
        self.assertEqual(without_duplicates([]), [])

    def test_ignores_spaces_around_the_email(self):
        contacts = [Contact("Dee", "dee@example.com"), Contact("Dee", " dee@example.com ")]
        self.assertEqual(len(without_duplicates(contacts)), 1)

    def test_returns_each_contact_exactly_as_it_was_entered(self):
        contacts = without_duplicates([Contact("Eli", " Eli@Example.com")])
        self.assertEqual(contacts, [Contact("Eli", " Eli@Example.com")])

    def test_people_who_share_a_name_but_not_an_email_are_both_kept(self):
        contacts = [Contact("Sam", "sam@example.com"), Contact("Sam", "sam@example.org")]
        self.assertEqual(without_duplicates(contacts), contacts)
