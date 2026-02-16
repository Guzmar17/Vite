import random

# -------------------------
# Definició de cartes
# -------------------------
cartes_organs = ["Organ-Cor", "Organ-Pulmons", "Organ-Cervell", "Organ-Ronyó"]
cartes_virus = ["Virus"]
cartes_medicament = ["Medicament"]

# -------------------------
# Inicialitzar jugadors
# -------------------------
def inicialitzar_jugador(nom):
    return {
        "nom": nom,
        "cartes_mà": [],
        "òrgan_sà": [],
        "òrgan_infectat": [],
    }

# -------------------------
# Baralla i repartir cartes
# -------------------------
def crear_baralla():
    baralla = cartes_organs*2 + cartes_virus*6 + cartes_medicament*4
    random.shuffle(baralla)
    return baralla

def repartir_cartes(jugador, baralla, descartades, n=3):
    for _ in range(n):
        if not baralla:  # Rebarallar cartes descartades si s'acaba
            if descartades:
                print("\n🔄 La baralla s'ha acabat! Rebarallant cartes descartades...\n")
                baralla.extend(descartades)
                random.shuffle(baralla)
                descartades.clear()
            else:
                print("\n⚠️ No queden cartes per robar!\n")
                return
        jugador["cartes_mà"].append(baralla.pop())

# -------------------------
# Mostra estat jugador
# -------------------------
def mostrar_estat_jugadors(jugador, pc):
    print("\n==============================")
    print(f"{jugador['nom']}:")
    print(f"  Òrgans sans: {jugador['òrgan_sà']}")
    print(f"  Òrgans infectats: {jugador['òrgan_infectat']}")
    print(f"  Cartes a la mà: {jugador['cartes_mà']}")
    print("------------------------------")
    print(f"{pc['nom']}:")
    print(f"  Òrgans sans: {pc['òrgan_sà']}")
    print(f"  Òrgans infectats: {pc['òrgan_infectat']}")
    print("==============================\n")

# -------------------------
# Torn del jugador
# -------------------------
def torn_jugador(jugador, pc, baralla, descartades):
    mostrar_estat_jugadors(jugador, pc)
    print("Escull una carta per jugar:")
    for idx, carta in enumerate(jugador["cartes_mà"]):
        print(f"{idx+1}. {carta}")
    try:
        opcio = int(input("Número de carta: ")) - 1
        carta = jugador["cartes_mà"].pop(opcio)
    except:
        print("Entrada invàlida, es descarta la primera carta.")
        carta = jugador["cartes_mà"].pop(0)

    # Aplicar efecte
    if carta in cartes_organs:
        jugador["òrgan_sà"].append(carta)
        print(f"{jugador['nom']} posa {carta} davant seu!")
    elif carta in cartes_virus:
        if pc["òrgan_sà"]:
            atacat = random.choice(pc["òrgan_sà"])
            pc["òrgan_sà"].remove(atacat)
            pc["òrgan_infectat"].append(atacat)
            print(f"{jugador['nom']} infecta {atacat} del PC!")
        else:
            print("PC no té òrgans sans a infectar.")
    elif carta in cartes_medicament:
        if jugador["òrgan_infectat"]:
            curat = random.choice(jugador["òrgan_infectat"])
            jugador["òrgan_infectat"].remove(curat)
            jugador["òrgan_sà"].append(curat)
            print(f"{jugador['nom']} cura {curat}!")
        else:
            print("No hi ha òrgans infectats per curar.")
    descartades.append(carta)
    repartir_cartes(jugador, baralla, descartades, 1)

# -------------------------
# Torn del PC
# -------------------------
def torn_pc(pc, jugador, baralla, descartades):
    if not pc["cartes_mà"]:
        repartir_cartes(pc, baralla, descartades, 1)
    carta = pc["cartes_mà"].pop(0)
    print(f"PC juga {carta}!")
    if carta in cartes_organs:
        pc["òrgan_sà"].append(carta)
        print(f"PC posa {carta} davant seu!")
    elif carta in cartes_virus:
        if jugador["òrgan_sà"]:
            atacat = random.choice(jugador["òrgan_sà"])
            jugador["òrgan_sà"].remove(atacat)
            jugador["òrgan_infectat"].append(atacat)
            print(f"PC infecta {atacat} teu!")
        else:
            print("No tens òrgans sans a infectar.")
    elif carta in cartes_medicament:
        if pc["òrgan_infectat"]:
            curat = random.choice(pc["òrgan_infectat"])
            pc["òrgan_infectat"].remove(curat)
            pc["òrgan_sà"].append(curat)
            print(f"PC cura {curat}!")
        else:
            print("PC no té òrgans infectats per curar.")
    descartades.append(carta)
    repartir_cartes(pc, baralla, descartades, 1)

# -------------------------
# Comprovar guanyador
# -------------------------
def comprovar_guanyador(jugador, pc):
    if len(set(jugador["òrgan_sà"])) == 4:
        return jugador["nom"]
    elif len(set(pc["òrgan_sà"])) == 4:
        return pc["nom"]
    return None

# -------------------------
# Joc principal
# -------------------------
def jugar_vs_pc():
    baralla = crear_baralla()
    descartades = []
    jugador = inicialitzar_jugador("Jugador")
    pc = inicialitzar_jugador("PC")
    repartir_cartes(jugador, baralla, descartades)
    repartir_cartes(pc, baralla, descartades)

    torn = 0
    while True:
        if torn % 2 == 0:
            print("\n--- Torn Jugador ---")
            torn_jugador(jugador, pc, baralla, descartades)
        else:
            print("\n--- Torn PC ---")
            torn_pc(pc, jugador, baralla, descartades)

        guanyador = comprovar_guanyador(jugador, pc)
        if guanyador:
            print(f"\n🎉 Guanyador: {guanyador}! 🎉")
            mostrar_estat_jugadors(jugador, pc)
            break

        torn += 1

# -------------------------
# Executar joc
# -------------------------
print("=== Mini Virus! vs PC (Terminal) ===")
jugar_vs_pc()