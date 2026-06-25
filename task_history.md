# Istorija izvršenih zadataka (Task History)

## Zadatak 0: Tabela za testiranje na osnovu slučajeva korišćenja (5 poena)
**Status:** ✅ Završeno
**Opis rešenja:**
Kreiran je dokument `PlanTestiranja.md`. U njemu sam prvo dodao tabelu koja pokriva osnovne slučajeve korišćenja (Use Cases) aplikacije, tačno onako kako je definisano u zahtevu. Tabela sadrži kolone: *Slučaj korišćenja*, *Funkcija koja se testira*, *Inicijalno stanje sistema*, *Ulazi* i *Očekivani izlaz*. Obuhvaćeni su glavni procesi poput registracije, prijave, pretrage, dodavanja u korpu i poručivanja.

## Zadatak 1: Izrada plana testiranja aplikacije (7 poena)
**Status:** ✅ Završeno
**Opis rešenja:**
U istom dokumentu (`PlanTestiranja.md`) napisan je kompletan test plan aplikacije. 
- Definisani su cilj i obim testiranja.
- Precizirane su funkcionalnosti koje se testiraju, kao i one koje su isključene (npr. eksterna naplata pravom karticom).
- Opisane su vrste testiranja (jedinično, integraciono, REST API, React, sistemsko, prihvatljivosti).
- Definisani su okruženje, alati (JUnit 5, Mockito, Vitest, React Testing Library), kriterijumi, način evidentiranja grešaka i rizici.
- Kreirana je detaljna tabela sa **8 test scenarija** koji obuhvataju sve zahtevane funkcionalnosti (registracija, prijava, pretraga, korpa, plaćanje, obavesti me, specijalno poručivanje i obrada porudžbine). Tabela sadrži sva propisana polja (ID, Funkcionalnost, Preduslovi, Koraci, Podaci, Rezultat, Prioritet).

## Zadatak 2: Jedinično testiranje Spring Boot aplikacije korišćenjem JUnit-a (8 poena)
**Status:** ✅ Završeno
**Opis rešenja:**
Napravljena je test klasa `OrderServiceTest.java` pomoću koje je izolirano i detaljno testirana servisna metoda za kreiranje porudžbine (`createOrder`). 
Dodat je i uslov u `OrderService.java` koji proverava da li je korpa prazna, kako bi kod u potpunosti pratio testne zahteve.
Napisano je tačno **5 jediničnih testova** koristeći obrazac Arrange – Act – Assert:
1. `testCreateOrder_Success()` - Uspešno kreiranje porudžbine i umanjivanje zaliha.
2. `testCreateOrder_EmptyCart_ThrowsException()` - Pokušaj kreiranja sa praznom korpom.
3. `testCreateOrder_UserNotFound_ThrowsException()` - Klijent ne postoji u bazi.
4. `testCreateOrder_InsufficientStock_ThrowsException()` - Artikal nema dovoljnu količinu na stanju.
5. `testCreateOrder_CalculatesTotalPriceCorrectly()` - Tačno izračunavanje ukupne cene.

Svi testovi su uspešno pokrenuti komandom: `mvn test -Dtest=OrderServiceTest`

**Kako pokrenuti i testirati ovo lokalno:**
Ukoliko želite sami da pokrenete ove testove kroz terminal, potrebno je da obezbedite da se koristi Java 21. S obzirom da imate više verzija Jave, komanda koju treba da pokrenete unutar `backend` foldera je sledeća:
```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 && mvn test -Dtest=OrderServiceTest
```
Ukoliko želite da pokrenete sve testove u celom projektu, pokrećete:
```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 && mvn test
```

**Odgovori na dodatna pitanja iz zadatka:**
- **Jedinica koja se testira:** Metoda `createOrder` u okviru klase `OrderService` – koja sadrži jezgro poslovne logike za upravljanje narudžbinama.
- **Simulirane zavisnosti:** `UserRepository`, `ProductRepository` i `OrderRepository`. Ovi repozitorijumi su "mokovani" koristeći anotaciju `@Mock` kako bi nam uvek vraćali predvidive rezultate (bez povezivanja sa pravom bazom).
- **Zašto se ne koristi prava baza:** Kod jediničnih (Unit) testova cilj je proveriti extendsivnu poslovnu logiku isključivo u okviru jedne klase (ili funkcije). Korišćenjem prave baze testovi bi bili sporiji, zahtevali bi specifično okruženje i postali bi "integracioni testovi", a zavisili bi od konfiguracije, brzine upisa na disk i mreže. Zbog toga se koristi simulacija (Mockito) čime dobijamo 100% izolovane, brze i predvidljive testove.

## Zadatak 3: Integraciono testiranje Spring Boot REST API-ja (8 poena)
**Status:** ✅ Završeno
**Opis rešenja:**
Pre pisanja testova, implementirao sam **JWT (JSON Web Token)** i dodao ga kroz `pom.xml`, `JwtUtil` klasu i `AuthInterceptor`. Zatim sam ažurirao i frontend aplikaciju (`api.js`) da token redovno prima i šalje nazad kroz zaglavlje zahteva. Takođe, ažurirao sam enum statusa porudžbina da sadrži `CREATED -> PROCESSING -> SHIPPED -> DELIVERED` i dodao logiku zaštite u sam `OrderService` (ne može se prebaciti u `CREATED` nakon što je isporučena).
Kreirao sam i dodao H2 bazu podataka kao testnu zavisnost.
Zatim sam napisao klasu `OrderIntegrationTest.java` i implementirao tražena 4 testa koja u potpunosti koriste `@SpringBootTest` i `MockMvc`:
1. `testCreateOrder_Success` – Kreira porudžbinu, proverava HTTP 200, smanjenje količine artikla u bazi i status `CREATED`. (Controller -> Service -> Repository -> H2 DB)
2. `testCreateOrder_OutOfStock` – Pokušaj kreiranja narudžbine sa većom količinom nego što je na stanju (HTTP 400), i validacija da stanje u bazi ostaje netaknuto.
3. `testUnauthorizedAccess_ToEmployeeEndpoint` – Testira sigurnost. Klijent (sa običnim tokenom) pokušava da promeni status narudžbine koji može da menja samo zaposleni. Dobija tačan HTTP 403 (Forbidden) odgovor.
4. `testChangeOrderStatus_SuccessAndInvalidTransition` – Simulira ulogu zaposlenog i vrši višestruke prelaze: `CREATED -> PROCESSING -> SHIPPED -> DELIVERED`. Na kraju se testira nelegalan prelaz iz `DELIVERED -> CREATED` koji se uspešno odbija sa porukom (HTTP 400).

Svi integracioni testovi uspešno prolaze komandom:
```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 && mvn test -Dtest=OrderIntegrationTest
```

## Zadatak 4: Testiranje React frontenda i povezivanja sa Spring Boot backendom (7 poena)
**Status:** ✅ Završeno
**Opis rešenja:**
Prvo sam dodao neophodne biblioteke u `package.json` (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`) i konfigurisao `vite.config.js` da podržava `test` skriptu i `jsdom` okruženje.
Zatim sam kreirao setup fajl `src/setupTests.js` za automatsko čišćenje DOM-a nakon svakog testa.

Napravio sam datoteku **`HomePage.test.jsx`** koja sadrži testove za simuliranje svih 7 zahtevanih scenarija:
1. **Prikaz svih artikala nakon uspešnog učitavanja:** Proverava da li se artikli prikazuju na ekranu nakon asinhronog fetch poziva.
2. **Filtriranje artikala:** Testira odabir kategorije iz padajućeg menija i klik na dugme "Pretraži", uz proveru da li se šalje pravi GET zahtev sa parametrima na backend.
3. **Dodavanje dostupnog artikla u korpu:** Proverava da li se klikom na "Dodaj u korpu" uspešno poziva `addToCart` funkcija i aktivira pozitivna Toast notifikacija.
4. **Onemogućavanje dugmeta kada artikal nije na stanju:** Proverava da li artikal sa stanjem `0` gubi opciju "Dodaj u korpu".
5. **Prikaz opcije „Obavesti me“:** Proverava da li nedostupan artikal nudi dugme "Obavesti me" koje uspešno otvara modal prozor sa formom.
6. **Prikaz poruke o grešci (API nedostupan):** Simulira "Network Error" (odbijen HTTP zahtev) i proverava da li se pojavljuje Toast notifikacija: `Greška pri učitavanju artikala`.
7. **Uspešno slanje porudžbine backend aplikaciji:** Uvezao sam i `CheckoutPage.jsx` u ovaj test fajl da bih proverio komunikaciju sa backend-om (HTTP POST na `/api/orders`). Simulirano je popunjavanje forme i klik na "Potvrdi porudžbinu", uz proveru parametara POST zahteva i pražnjenje korpe.

**Kako pokrenuti i testirati ovo lokalno:**
Kako biste uspešno pokrenuli frontend testove, najpre potvrdite instalaciju zavisnosti otvaranjem novog terminala u `frontend/` folderu:
```bash
npm install --legacy-peer-deps
```
A zatim pokrenite test komandu:
```bash
npx vitest run
```
