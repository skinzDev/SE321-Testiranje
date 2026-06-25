# SE321-Testiranje
# Plan Testiranja Aplikacije "Auto Delovi"

## 1. Tabela za testiranje na osnovu slučajeva korišćenja

| Slučaj korišćenja | Funkcija koja se testira | Inicijalno stanje sistema | Ulazi | Očekivani izlaz |
| :--- | :--- | :--- | :--- | :--- |
| UC1: Registracija klijenta | `authApi.register` / Backend registracija | Klijent nije ulogovan, korisničko ime i email ne postoje u bazi. | Podaci forme (username, password, email, ime, adresa) | Korisnik se kreira u bazi sa ulogom CLIENT. Sistem vraća podatke korisnika, korisnik se loguje. |
| UC2: Prijava korisnika | `authApi.login` / Backend autentifikacija | Korisnik postoji u bazi, klijent nije ulogovan. | Username, password | Sistem proverava kredencijale, kreira sesiju, vraća podatke korisnika i rolu, UI se menja. |
| UC3: Pretraga artikala | `productApi.getAll` sa filterima | Baza sadrži više artikala. Klijent je na početnoj strani. | Filter parametri (search="Filter", brand="Bosch") | Prikazuje se lista isključivo onih artikala koji odgovaraju izabranim filterima. |
| UC4: Dodavanje u korpu | `addToCart` (CartContext) | Klijent ima praznu korpu, artikal je na stanju (stanje > 0). | Klik na "Dodaj u korpu" za konkretan artikal | Artikal se dodaje u korpu, broj u korpi raste, notifikacija se prikazuje. |
| UC5: Kreiranje porudžbine | `orderApi.create` | Korpa sadrži artikle. Korisnik je na Checkout strani. | Podaci za dostavu i odabrani način plaćanja. | Korpa se prazni, porudžbina se upisuje u bazu (status CREATED), zalihe se smanjuju. |

---

## 2. Test Plan Aplikacije

### 2.1 Cilj i obim testiranja
**Cilj testiranja:** Obezbediti da aplikacija funkcioniše ispravno, bezbedno i stabilno u skladu sa korisničkim zahtevima. Testiranje obuhvata validaciju poslovne logike, API interfejsa i korisničkog iskustva na frontendu.

**Obim testiranja:** 
Moduli za autentifikaciju, upravljanje artiklima, proces poručivanja (uključujući specijalne zahteve) i sistem notifikacija.

### 2.2 Funkcionalnosti koje će biti testirane
- Autentifikacija i autorizacija korisnika.
- Pretraga i filtriranje artikala.
- Manipulacija korpom i kreiranje porudžbine.
- Sistem za specijalno poručivanje delova.
- "Obavesti me" opcija za artikle van stanja.
- Upravljanje porudžbinama i zalihama od strane zaposlenih.

### 2.3 Funkcionalnosti koje nisu obuhvaćene testiranjem
- Integracija sa stvarnim bankovnim sistemima (simulirano lokalno).
- Slanje pravih email poruka eksternim servisima (simulirano lokalno).

### 2.4 Vrste testiranja koje će biti primenjene
- **Jedinično testiranje (Unit Testing):** Izolovano testiranje poslovne logike na Spring Boot servisima (JUnit 5, Mockito).
- **Integraciono testiranje:** Testiranje interakcije između različitih slojeva backenda koristeći Spring Boot Test okruženje i testnu bazu.
- **Testiranje REST API-ja:** Validacija endpointova pomoću alatke MockMvc.
- **Testiranje React komponenti:** Provera korisničkog interfejsa koristeći Vitest i React Testing Library.
- **Sistemsko testiranje (E2E):** Testiranje kompletnog toka podataka na interfejsu pomoću Playwright platforme.

### 2.5 Testno okruženje
- **OS:** Cross-platform (Linux/Windows/macOS).
- **Baza podataka za testiranje:** Namenska testna in-memory SQLite baza za backend testove.
- **Frontend okruženje:** JSDOM za komponentno testiranje, Chromium za E2E.

### 2.6 Alati i biblioteke za testiranje
- **Backend:** JUnit 5, Mockito, Spring Boot Test, SQLite JDBC.
- **Frontend:** Vitest, React Testing Library, JSDOM, Playwright.

### 2.7 Kriterijumi za početak i završetak testiranja
- **Početak:** Modul mora biti u potpunosti implementiran i uspešno se kompajlirati.
- **Završetak:** Svi planirani testovi su izvršeni, a svi kritični testovi imaju status usvojen ("Passed"). Nema otvorenih grešaka blokirajućeg nivoa.

### 2.8 Način evidentiranja grešaka
Greške se evidentiraju po definisanom formatu:
- ID, Naziv, Opis problema.
- Koraci za reprodukciju.
- Očekivano naspram stvarnog ponašanja.
- Priloženi dijagnostički logovi i prioritet problema.

### 2.9 Rizici pri testiranju
- Nemogućnost potpunog testiranja isporuke elektronske pošte u realnim uslovima bez dediciranog servisa.
- Testiranje mrežnih anomalija i prekida komunikacije.

---

## 3. Tabela test scenarija

| ID | Funkcionalnost | Preduslovi | Koraci testiranja | Testni podaci | Očekivani rezultat | Prioritet |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TS-01 | Registracija klijenta | Aplikacija je pokrenuta. | 1. Otvori formu za registraciju.<br>2. Unesi podatke.<br>3. Klikni Registruj se. | user="pera", pass="123" | Korisnik se kreira i automatski prijavljuje. | High |
| TS-02 | Prijava korisnika | Korisnik sa kredencijalima postoji. | 1. Otvori login formu.<br>2. Unesi podatke.<br>3. Potvrdi. | user="pera", pass="123" | Prijava uspešna, korisnik vidi svoje ime na navigaciji. | High |
| TS-03 | Pretraga artikala | U bazi postoje delovi proizvođača "Bosch". | 1. U filter za proizvođača odaberi "Bosch".<br>2. Klikni Pretraži. | brand="Bosch" | Prikazuju se isključivo artikli brenda "Bosch". | Medium |
| TS-04 | Dodavanje u korpu | Artikal je dostupan na stanju. | 1. Klikni na dugme "Dodaj u korpu". | Artikal ID=1 | Artikal prelazi u korpu i brojač se uvećava. | High |
| TS-05 | Plaćanje pouzećem | Korpa nije prazna. Prikazana je Checkout forma. | 1. Odaberi opciju plaćanja.<br>2. Potvrdi porudžbinu. | adresa="Ulica 1", metod="Pouzeće" | Porudžbina je prosleđena. Korpa je ispražnjena. | High |
| TS-06 | Opcija „Obavesti me“ | Odabrani artikal trenutno nije na stanju. | 1. Klikni na Obavesti me.<br>2. Unesi email.<br>3. Potvrdi. | email="test@test.com" | Prikazuje se poruka o uspehu. Zapis se beleži u bazu. | Medium |
| TS-07 | Specijalno poručivanje | Prikazana je forma za /special-order. | 1. Unesi marku automobila i opis.<br>2. Pošalji zahtev. | marka="BMW", opis="Far" | Prikaz uspeha, zahtev dobija status PENDING. | Medium |
| TS-08 | Obrada porudžbine | Zaposleni ima pristup sekciji za upravljanje. | 1. Pronađi postojeću porudžbinu.<br>2. Promeni status. | Status: DELIVERED | Status se evidentira i porudžbina menja stanje isporuke. | High |

---

## 4. Izveštaj o sprovedenom testiranju

U ovom odeljku su dokumentovani rezultati izvršenih testova tokom faza razvoja.

### 4.1 Jedinično testiranje (Unit)
- **Komponente koje se testiraju:** Ključni servisi poslovne logike, primarno `OrderService`.
- **Alati:** JUnit 5, Mockito.
- **Pristup:** Repozitorijumi podacima su zamenjeni izolatorima (Mock objektima) u cilju postizanja stabilnog okruženja potpuno nezavisnog od produkcione ili testne baze.
- **Implementirani scenariji:**
  1. Provera ispravnosti pri kreiranju porudžbine i tačnosti kalkulacije cena.
  2. Bezbedno rukovanje nevalidnim zahtevima (odsustvo artikala u korpi, nepostojeći korisnik).
  3. Validacija logike smanjenja zaliha i detekcija pokušaja prekomerne kupovine.
  4. Ispitivanje dozvoljenih prelaza stanja narudžbina i odbijanje nepravilnih (npr. otkazivanje uspešno isporučene robe).
  5. Adekvatno vraćanje proizvoda na originalno stanje skladišta prilikom poništenja porudžbine.
- **Status izvršenja:** Testovi uspešno prolaze bez grešaka.

### 4.2 Integraciono testiranje REST API-ja
- **Modul koji se testira:** Sinergija kontrolera, servisa i pristupa podacima kroz slojeve.
- **Alati:** Spring Boot Test, MockMvc, in-memory baza podataka (SQLite lokalna baza).
- **Pristup:** Testiranje se sprovodi inicijalizacijom aplikacije u posebnim Spring okruženjima uz simulaciju autorizacionih tokena.
- **Implementirani scenariji:**
  1. End-to-end simulacija HTTP zahteva za formiranje porudžbine (kod 200) i direktna validacija perzistentnosti u bazi.
  2. Tretiranje potencijalno štetnih zahteva usmerenih ka oštećenju integriteta lagera (kod 400).
  3. Provera snage bezbednosnog prstena kroz blokiranje lažnih i neovlašćenih administratorskih poziva (kod 403).
  4. Sekvencijalna modifikacija narudžbinskih stanja i utvrđivanje blokade za nedozvoljene prelaze.
- **Status izvršenja:** Integracioni testovi uspešno prolaze u SQLite okruženju.

### 4.3 Testiranje React frontenda i End-to-End
- **Alati:** Vitest, React Testing Library, Playwright.
- **Pristup:** Mock-ovanje celokupnog API komunikacionog sloja kod jediničnih komponenti. E2E se pokreće u Chromium veb pretraživaču imitirajući ponašanje stvarnog korisnika.
- **Implementirani scenariji (Vitest):**
  1. Ispravno renderovanje artikala po preuzimanju sa servera.
  2. Promena stanja dugmadi kod artikala sa nultom količinom.
  3. Uspešan rad sa modalnim formama za notifikacije i unos kontakt informacija.
  4. Testiranje rukovanja greškama prilikom iznenadnih prekida API servisa (mrežne greške).
- **Implementirani E2E scenariji (Playwright):**
  1. Automatizovana sekvenca posete početnoj strani, odabira proizvoda, provere stanja korpe i odlaska na navigacionu rutu za naplatu.
- **Status izvršenja:** Testovi korisničkog interfejsa uspešno i efikasno prolaze.

---

### 4.4 Zbirni pregled sprovedenih testova

| Vrsta testiranja | Tehnologije / Alati | Broj testova | Status |
| :--- | :--- | :---: | :---: |
| **Jedinično testiranje** | JUnit 5, Mockito | 12 | Položeno |
| **Integraciono testiranje** | Spring Boot Test, MockMvc, SQLite | 4 | Položeno |
| **Frontend testiranje (Izolovano)** | Vitest, React Testing Library, JSDOM | 6 | Položeno |
| **End-to-End testiranje** | Playwright | 1 | Položeno |
| **UKUPNO** | | **23** | **Usvojeno** |
