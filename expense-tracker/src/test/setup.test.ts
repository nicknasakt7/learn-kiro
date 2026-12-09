describe('test runner', () => {
  it('รันได้ มี jsdom และ localStorage ที่ล้างทุก test', () => {
    expect(localStorage.length).toBe(0);
    localStorage.setItem('k', 'v');
    expect(localStorage.getItem('k')).toBe('v');
    expect(document.body).toBeInTheDocument();
  });
});
