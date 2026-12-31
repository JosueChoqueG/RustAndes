use laravel::http::Download;

pub fn build_csv_download(filename: &str, headers: &[&str], rows: &[Vec<String>]) -> Download {
    // UTF-8 BOM lets Microsoft Excel open accented Spanish text directly without mojibake...
    let mut out = String::from("\u{feff}");
    out.push_str(&encode_row(headers.iter().copied()));

    for row in rows {
        out.push_str(&encode_row(row.iter().map(String::as_str)));
    }

    Download::new(filename, out)
}

fn encode_row<'a>(cells: impl IntoIterator<Item = &'a str>) -> String {
    let mut line = String::new();
    for (idx, cell) in cells.into_iter().enumerate() {
        if idx > 0 {
            line.push(',');
        }
        if cell.contains([',', '"', '\n', '\r']) {
            line.push('"');
            line.push_str(&neutralize_formula(cell).replace('"', "\"\""));
            line.push('"');
        } else {
            line.push_str(&neutralize_formula(cell));
        }
    }
    line.push_str("\r\n");
    line
}

fn neutralize_formula(cell: &str) -> String {
    match cell.chars().next() {
        Some('=' | '+' | '-' | '@' | '\t' | '\r') => format!("'{cell}"),
        _ => cell.to_string(),
    }
}
