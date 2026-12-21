# FixFirst

Compare the cost of repairing or replacing a fridge, washing machine, air conditioner, or oven. FixFirst turns your inputs into a workshop job ticket with a clear recommendation, the numbers behind it, and questions to ask a technician.

![Desktop FixFirst job ticket for the fictional fridge example, showing Replace likely and the LKR 85,500 planning ceiling](screenshots/desktop.png)

![Mobile FixFirst job ticket with the verdict first and optional details collapsed](screenshots/mobile.png)

## Live demo

[Open the FixFirst demo](https://eldersmahithsheshan.github.io/FixFirst/) and select **Try the fridge example**. The demo shares a GitHub Pages hostname with other projects; use fictional data only and keep real cases in a local copy.

## Try it locally

1. Download [Workshop.zip](Workshop.zip) and extract it.
2. Open `index.html` in a current browser. If your browser blocks local files, see [START.txt](START.txt) for a local-server option using Python if it is already installed.
3. Choose **Try the fridge example** to explore with fictional data.

## What it does

- Walks through appliance, symptoms and safety, costs and quotes, then verdict and brief.
- Compares up to three technician quotes and modelled replacement costs, with LKR as the default currency.
- Shows the calculations, planning assumptions, and how a different quote could change the result.
- Creates an editable technician brief and a printable ticket. WhatsApp, Gmail and email only open when you choose to share.
- Saves cases in this browser and supports JSON backups. Offline reload requires one successful load from a supported local HTTP or HTTPS origin.

## Privacy and safety

No account, backend, analytics or paid API is required. Cases and exports are not encrypted. Photos preview temporarily on the device and are never uploaded or attached automatically. Review the brief before opening an external draft; opening it shares the previewed text with that provider. Use fictional data when testing.

If you notice a safety warning, stop using the appliance and contact a qualified professional or the appropriate emergency or utility service. FixFirst provides decision support and questions to ask; it does not diagnose faults, give repair instructions or guarantee savings or lifespan.

[Testing and limitations](VALIDATION.md) · [MIT licence](LICENSE) · Built by Mahith Sheshan
